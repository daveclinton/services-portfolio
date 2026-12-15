# /// script
# requires-python = ">=3.12"
# dependencies = ["fonttools[woff]==4.69.1", "brotli==1.2.1", "uharfbuzz==0.57.0"]
# ///
"""Manual, offline candidate generation. Never imported by Next or run by builds.

uv run scripts/optimize-fonts.py capture
uv run scripts/optimize-fonts.py generate
uv run scripts/optimize-fonts.py check

Capture requires an existing production build. Generation uses checked-in inputs.
None of these commands activates fonts, starts a browser, or changes application CSS.
"""

import argparse
import csv
from copy import deepcopy
from hashlib import sha256
from html.parser import HTMLParser
from io import BytesIO
import json
from pathlib import Path
import re
import shutil
import subprocess
import unicodedata

from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
import uharfbuzz as hb

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "tools/fonts"
REPORTS = ROOT / "docs/font-audit"
MANIFEST = json.loads((ASSETS / "manifest.json").read_text())
HINT_TABLES = ("fpgm", "prep", "cvt ", "gasp", "hdmx", "LTSH", "VDMX", "cvar")
SAMPLES = (
    "AVATAR office affine fi fl 0123456789",
    "Café naïve Ångström Žižek œuvre l’été — “quotes”…",
    "Cafe\u0301 A\u030angstro\u0308m",
    "Σ α γ ε ι λ ν π ς ό Т е и м т ф і",
    "650 bold inside italics 600 inline SVG",
    "中文 日本語 한국어",
)


def digest(data):
    return sha256(data).hexdigest()


def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True) + "\n")


def runtime_files():
    return sorted(p for directory in ("app", "components", "lib", "content")
                  for p in (ROOT / directory).rglob("*")
                  if p.suffix in (".tsx", ".ts", ".css", ".mdx", ".json")) + [ROOT / "mdx-components.tsx"]


def runtime_hashes():
    return {str(p.relative_to(ROOT)): digest(p.read_bytes()) for p in runtime_files()}


def unicode_range(points):
    points = sorted(set(points))
    ranges = []
    for point in points:
        if ranges and point == ranges[-1][1] + 1:
            ranges[-1][1] = point
        else:
            ranges.append([point, point])
    return ",".join(f"U+{lo:04X}" + (f"-{hi:04X}" if hi != lo else "") for lo, hi in ranges)


def range_points(value):
    points = set()
    for token in value.split(","):
        token = token.strip().upper().removeprefix("U+")
        if "?" in token:
            lo, hi = token.replace("?", "0"), token.replace("?", "F")
        else:
            lo, _, hi = token.partition("-")
            hi = hi or lo
        points.update(range(int(lo, 16), int(hi, 16) + 1))
    return points


def font_info(path):
    font = TTFont(path)
    glyph_instructions = sum(len(getattr(font["glyf"][g], "program", None).getBytecode())
                             for g in font.getGlyphOrder()
                             if getattr(font["glyf"][g], "program", None))
    return {
        "bytes": path.stat().st_size, "sha256": digest(path.read_bytes()),
        "family": font["name"].getDebugName(1), "version": font["name"].getDebugName(5),
        "glyphs": len(font.getGlyphOrder()), "encoded_characters": len(font.getBestCmap()),
        "unicode_range": unicode_range(font.getBestCmap()), "units_per_em": font["head"].unitsPerEm,
        "axes": {a.axisTag: [a.minValue, a.defaultValue, a.maxValue] for a in font["fvar"].axes} if "fvar" in font else {},
        "features": {t: sorted({r.FeatureTag for r in font[t].table.FeatureList.FeatureRecord})
                     for t in ("GSUB", "GPOS") if t in font},
        "hint_tables": {t: font.reader.tables[t].length for t in HINT_TABLES if t in font},
        "glyph_instruction_bytes": glyph_instructions,
        "gasp": font["gasp"].gaspRange if "gasp" in font else None,
        "tables": {t: record.length for t, record in sorted(font.reader.tables.items())},
        "copyright": sorted({n.toUnicode() for n in font["name"].names if n.nameID == 0}),
    }


class Page(HTMLParser):
    """Inventory server markup, NOT a browser's rendered or computed DOM."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ignored = 0
        self.text = []
        self.preloads = []
        self.inline_font_styles = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ("script", "style", "head"):
            self.ignored += 1
        if tag == "link" and attrs.get("as") == "font" and attrs.get("rel") == "preload":
            self.preloads.append(attrs["href"])
        if not self.ignored:
            self.text.extend(attrs[key] for key in ("placeholder", "alt", "title") if attrs.get(key))
            if "font" in attrs.get("style", "").lower():
                self.inline_font_styles.append(attrs["style"])

    def handle_endtag(self, tag):
        if tag in ("script", "style", "head"):
            self.ignored -= 1

    def handle_data(self, data):
        if not self.ignored:
            self.text.append(data)


def capture(build, extra_pages=None):
    if not (build / "BUILD_ID").exists():
        raise SystemExit("Run pnpm build first. Capture is never part of that build.")
    REPORTS.mkdir(parents=True, exist_ok=True)
    (ASSETS / "baseline").mkdir(parents=True, exist_ok=True)
    families = {f["original_family"]: key for key, f in MANIFEST["fonts"].items()}
    faces, fallbacks, css_hashes, stylesheet_text = [], [], {}, []
    for path in sorted((build / "static").rglob("*.css")):
        css = path.read_text()
        stylesheet_text.append(css)
        css_hashes[str(path.relative_to(build))] = digest(path.read_bytes())
        for rule in re.findall(r"@font-face\s*\{[^}]+\}", css):
            family = re.search(r"font-family:([^;]+)", rule)[1].strip().strip('"\'')
            match = re.search(r"src:url\(([^)]+)\)", rule)
            if not match:
                if family.endswith(" Fallback"):
                    fallbacks.append(rule)
                continue
            if family not in families:
                raise SystemExit(f"Unreviewed web font: {family}")
            relative = match[1].strip('"\'')
            font_path = (path.parent / relative).resolve()
            saved = ASSETS / "baseline" / font_path.name
            shutil.copyfile(font_path, saved)
            face = font_info(saved)
            face.update({"key": families[family], "asset": str(saved.relative_to(ROOT)),
                         "url": "/_next/" + str(font_path.relative_to(build)), "css": rule,
                         "declared_unicode_range": re.search(r"unicode-range:([^}]+)", rule)[1],
                         "font_display": re.search(r"font-display:([^;]+)", rule)[1],
                         "font_style": re.search(r"font-style:([^;]+)", rule)[1]})
            faces.append(face)
    if len(faces) != 10 or len(fallbacks) != 2:
        raise SystemExit("Font topology changed; review capture before updating the manifest.")
    by_url = {face["url"]: face for face in faces}
    pages = []
    documents = []
    for path in sorted((build / "server/app").rglob("*.html")):
        name = str(path.relative_to(build / "server/app"))[:-5]
        if name.startswith("_"):
            continue
        documents.append(("/" if name == "index" else "/" + name, path))
    if extra_pages:
        for route, filename in json.loads((extra_pages / "routes.json").read_text()).items():
            documents.append((route, extra_pages / filename))
    for route, path in documents:
        page = Page()
        page.feed(path.read_text())
        points = set(map(ord, "".join(page.text)))
        preloads = [{"url": url, "bytes": by_url[url]["bytes"]} for url in page.preloads]
        eligible = [face for face in faces
                    if points & range_points(face["declared_unicode_range"]) & range_points(face["unicode_range"])]
        # Both families are deliberately counted: static eligibility is an upper bound,
        # not computed CSS font matching. Preloads are guaranteed HTML declarations only.
        all_urls = {p["url"] for p in preloads} | {f["url"] for f in eligible}
        pages.append({"route": route,
                      "html_sha256": digest(path.read_bytes()), "characters": sorted(points),
                      "preloads": preloads, "preload_bytes": sum(p["bytes"] for p in preloads),
                      "eligible_font_urls_upper_bound": sorted(all_urls),
                      "eligible_font_bytes_upper_bound": sum(by_url[url]["bytes"] for url in all_urls),
                      "inline_font_styles": sorted(set(page.inline_font_styles))})
    evidence = []
    for path in runtime_files():
        for line, value in enumerate(path.read_text().splitlines(), 1):
            if re.search(r"font(?:Weight|Family|Style|Variation|Feature|Optical)|font-(?:weight|family|style|variation|feature|optical|variant|bold|medium|semibold|normal)|\bitalic\b|hyphens", value):
                evidence.append({"file": str(path.relative_to(ROOT)), "line": line, "text": value.strip()})
    observed = {cp for page in pages for cp in page["characters"]}
    # Includes non-ASCII in component strings and content not necessarily mounted initially.
    for path in runtime_files():
        observed.update(ord(char) for char in path.read_text() if ord(char) > 127)
    baseline = {"git_commit": subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip(),
                "build_id": (build / "BUILD_ID").read_text().strip(), "runtime_hashes": runtime_hashes(),
                "css_hashes": css_hashes, "faces": faces, "fallback_rules": fallbacks,
                "pages": pages, "observed_characters": sorted(observed), "style_evidence": evidence,
                "server_only_og_font": font_info(ROOT / "assets/HankenGrotesk-Bold.ttf"),
                "browser_measurements": None, "pixel_diffs": None,
                "hyphens_auto_in_compiled_css": bool(re.search(r"(?<![-\w])hyphens\s*:\s*auto", "\n".join(stylesheet_text))),
                "limitations": ["No browser engines: no computed styles, network requests or pixel diffs.",
                                "Page characters include closed details, hidden markup and input placeholders.",
                                "Eligible byte totals count both font families and overestimate actual requests.",
                                "Dynamic Ask AI, unsaved drafts and client-only data cannot be exhaustively enumerated."]}
    write_json(REPORTS / "baseline.json", baseline)
    print(f"Captured {len(faces)} files and {len(pages)} HTML routes; no browsers used.")


def load_inputs(verify_runtime=True):
    baseline = json.loads((REPORTS / "baseline.json").read_text())
    if verify_runtime and baseline["runtime_hashes"] != runtime_hashes():
        raise SystemExit("Runtime source changed. Build and capture again; do not reuse a stale corpus.")
    for config in MANIFEST["fonts"].values():
        if digest((ASSETS / config["source"]).read_bytes()) != config["source_sha256"]:
            raise SystemExit("Upstream font checksum mismatch; do not silently upgrade fonts.")
    return baseline


def roundtrip(font):
    font.recalcTimestamp = False
    font.flavor = None
    stream = BytesIO()
    font.save(stream)
    return TTFont(BytesIO(stream.getvalue()), recalcTimestamp=False)


def prepared_font(config, weights):
    font = TTFont(ASSETS / config["source"], recalcTimestamp=False)
    # Preserve fractional IUP deltas; a separate comparison reports residual drift
    # against the already-instanced Google subsets. Never assume equivalent versions.
    axis = next(axis for axis in font["fvar"].axes if axis.axisTag == "wght")
    if weights == [axis.defaultValue, axis.maxValue]:
        # The positive normalization map is unchanged when only moving min to
        # the existing default. Re-instancing those live tuples would expand
        # fractional IUP deltas and round them during serialization. Leave
        # their bytes alone and remove only tuples that are zero everywhere
        # in the retained interval. This is deliberately narrower than a
        # general-purpose axis limiter.
        if config["fixed_axes"]:
            font = instantiateVariableFont(font, config["fixed_axes"], inplace=True, optimize=False)
            font = roundtrip(font)
        axis = next(axis for axis in font["fvar"].axes if axis.axisTag == "wght")
        axis.minValue = weights[0]
        font["fvar"].instances = [instance for instance in font["fvar"].instances
                                  if weights[0] <= instance.coordinates["wght"] <= weights[1]]
        for glyph, variations in font["gvar"].variations.items():
            font["gvar"].variations[glyph] = [variation for variation in variations
                if not (variation.axes.get("wght", (0, 0, 0))[1] < 0
                        and variation.axes["wght"][2] <= 0)]
    else:
        limits = {**config["fixed_axes"], "wght": tuple(weights)}
        font = instantiateVariableFont(font, limits, inplace=True, optimize=False)
    # Google's active web subsets have no prep/fpgm programs; do not reintroduce them.
    for tag in HINT_TABLES:
        if tag != "gasp" and tag in font:
            del font[tag]
    return roundtrip(font)


def renamed(font, config):
    family = config["candidate_family"]
    ps_name = family.replace(" ", "")
    replacements = {1: family, 2: "Regular", 3: ps_name + ";" + config["source_sha256"][:12],
                    4: family + " Regular", 6: ps_name + "-Regular", 16: family, 17: "Regular",
                    21: family, 22: "Regular", 25: ps_name}
    for record in font["name"].names:
        value = replacements.get(record.nameID)
        if value is None and record.nameID not in (0, 13, 14):
            value = record.toUnicode().replace(config["original_family"], family).replace("SourceSerif4", ps_name).replace("HankenGrotesk", ps_name)
        if value is not None:
            record.string = value.encode(record.getEncoding(), errors="strict")
    return font


def make_subset(source, config, points, hinting):
    font = deepcopy(source)
    options = subset.Options()
    options.layout_features = config["features"]
    options.hinting = hinting
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14, 16, 17, 21, 22, 25]
    options.name_legacy = True
    options.recalc_timestamp = False
    options.canonical_order = True
    subsetter = subset.Subsetter(options=options)
    subsetter.populate(unicodes=points)
    subsetter.subset(font)
    renamed(font, config)
    if not hinting:
        for tag in HINT_TABLES:
            if tag in font:
                del font[tag]
    # Save and reopen: empty sparse gvar entries can be absent in memory after
    # instancing; serializing restores a complete glyph-indexed table.
    font = roundtrip(font)
    font.flavor = "woff2"
    output = BytesIO()
    font.save(output)
    return output.getvalue()


def keep_sets(baseline, key, source):
    available = set()
    for face in baseline["faces"]:
        if face["key"] == key:
            available.update(range_points(face["unicode_range"]) & range_points(face["declared_unicode_range"]))
    requested = set(baseline["observed_characters"]) | {0x2010, 0x2022, 0x2026}
    for lo, hi in MANIFEST["retain_ranges"]:
        requested.update(range(lo, hi + 1))
    # CSS uppercase and decomposed accents can introduce characters not literal in HTML.
    for cp in tuple(requested):
        requested.update(map(ord, chr(cp).upper() + chr(cp).lower() + unicodedata.normalize("NFD", chr(cp))))
    keep = requested & available
    if keep - set(source.getBestCmap()):
        raise SystemExit("Upstream font lost a retained baseline character.")
    core = set(map(ord, MANIFEST["core"]["characters"]))
    for lo, hi in MANIFEST["core"]["ranges"]:
        core.update(range(lo, hi + 1))
    # Keep marks used to decompose core characters in the core when supported.
    core.update(cp for cp in keep if 0x300 <= cp <= 0x36F)
    return core & keep, keep - core, sorted(requested - available)


def pen_delta(first, second):
    if len(first) != len(second):
        return None
    delta = 0.0
    for (op, pts), (other_op, other_pts) in zip(first, second):
        if op != other_op or len(pts) != len(other_pts):
            return None
        for a, b in zip(pts, other_pts):
            if a is None or b is None:
                if a != b:
                    return None
            else:
                delta = max(delta, *(abs(x - y) for x, y in zip(a, b)))
    return delta


def compare_geometry(baseline, key, path, weights):
    after = TTFont(path)
    cmap = after.getBestCmap()
    # Follow the original CSS face order and masks, including overlap in Latin subsets.
    owners = {}
    fonts = {}
    for face in baseline["faces"]:
        if face["key"] != key:
            continue
        font = TTFont(ROOT / face["asset"])
        fonts[face["asset"]] = font
        for cp in set(font.getBestCmap()) & range_points(face["declared_unicode_range"]):
            owners[cp] = face["asset"]
    results = []
    for weight in weights:
        target = after.getGlyphSet(location={"wght": weight})
        origins = {name: f.getGlyphSet(location={"wght": weight}) for name, f in fonts.items()}
        changed, max_delta, widths = [], 0.0, 0.0
        for cp, glyph in sorted(cmap.items()):
            owner = owners[cp]
            origin = origins[owner]
            original = origin[fonts[owner].getBestCmap()[cp]]
            a, b = DecomposingRecordingPen(origin), DecomposingRecordingPen(target)
            original.draw(a)
            target[glyph].draw(b)
            delta = pen_delta(a.value, b.value)
            width_delta = abs(original.width - target[glyph].width)
            widths = max(widths, width_delta)
            if delta is None or delta > 1e-8 or width_delta > 1e-8:
                changed.append(f"U+{cp:04X}")
            max_delta = max(max_delta, delta or 0)
        results.append({"weight": weight, "glyphs_compared": len(cmap), "changed_glyphs": len(changed),
                        "examples": changed[:12], "max_coordinate_delta_design_units": max_delta,
                        "max_advance_delta_design_units": widths})
    return results


def shaped(font, text, weight, tabular):
    data = BytesIO()
    font.flavor = None
    font.save(data)
    face = hb.Face(data.getvalue())
    renderer = hb.Font(face)
    renderer.set_variations({"wght": weight})
    renderer.scale = (face.upem, face.upem)
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    hb.shape(renderer, buffer, {"tnum": tabular})
    # Different glyph counts need not mean different geometry: HarfBuzz may
    # normalize e + acute to one precomposed glyph in one subset but not another.
    # Compare absolute contour geometry and total advances, not glyph IDs/clusters.
    glyphs = font.getGlyphSet(location={"wght": weight})
    order = font.getGlyphOrder()
    contours, current = [], []
    cursor_x, cursor_y = 0, 0
    for info, position in zip(buffer.glyph_infos, buffer.glyph_positions):
        pen = DecomposingRecordingPen(glyphs)
        glyphs[order[info.codepoint]].draw(pen)
        for operation, points in pen.value:
            if operation == "moveTo" and current:
                contours.append(current)
                current = []
            adjusted = [None if point is None else [round(point[0] + cursor_x + position.x_offset, 6),
                                                   round(point[1] + cursor_y + position.y_offset, 6)]
                        for point in points]
            current.append([operation, adjusted])
            if operation in ("closePath", "endPath"):
                contours.append(current)
                current = []
        cursor_x += position.x_advance
        cursor_y += position.y_advance
    if current:
        contours.append(current)
    return [cursor_x, cursor_y, sorted(json.dumps(contour) for contour in contours)]


def generate():
    baseline = load_inputs()
    output = ASSETS / "candidates"
    output.mkdir(parents=True, exist_ok=True)
    summary = {"status": "inactive candidates; NOT pixel-verified", "variants": {},
               "pixel_diff_results": {"status": "not run: user prohibits browser engines", "changed_pixels": None},
               "browser_font_requests": None, "actual_production_bytes_saved": 0,
               "baseline_commit": baseline["git_commit"], "candidate_files_sha256": {}}
    for variant, setting in MANIFEST["variants"].items():
        folder = output / variant
        folder.mkdir(parents=True, exist_ok=True)
        css, preload, families = [], [], {}
        core_total = 0
        for key, config in MANIFEST["fonts"].items():
            source = prepared_font(config, setting["weight_range"])
            policies = {face["font_display"] for face in baseline["faces"] if face["key"] == key}
            if len(policies) != 1:
                raise SystemExit("Mixed font-display policies require review, not normalization.")
            display_policy = next(iter(policies))
            core, extended, unsupported = keep_sets(baseline, key, source)
            parts, shaping = {}, []
            for part, points in (("core", core), ("extended", extended)):
                path = folder / f"{key}-{part}.woff2"
                path.write_bytes(make_subset(source, config, points, setting["hinting"]))
                info = font_info(path)
                info["geometry_against_active_subsets"] = compare_geometry(baseline, key, path, MANIFEST["verification_weights"])
                parts[part] = info
                summary["candidate_files_sha256"][str(path.relative_to(ROOT))] = info["sha256"]
                cmap = set(TTFont(path).getBestCmap())
                assert cmap == points, "Subset cmap differs from the planned unicode-range"
                family = config["candidate_family"]
                css.append(f'@font-face {{\n  font-family: "{family}";\n  font-style: normal;\n  font-weight: {setting["weight_range"][0]} {setting["weight_range"][1]};\n  font-display: {display_policy};\n  src: url("./{path.name}") format("woff2");\n  unicode-range: {info["unicode_range"]};\n}}')
                if part == "core":
                    core_total += info["bytes"]
                    preload.append(f'<link rel="preload" as="font" type="font/woff2" crossorigin="anonymous" href="/fonts/{path.name}" />')
                for weight in [w for w in MANIFEST["verification_weights"] if w <= setting["weight_range"][1]]:
                    for sample in SAMPLES:
                        text = "".join(c for c in sample if ord(c) in cmap)
                        if not text:
                            continue
                        for tabular in (False, True):
                            if shaped(deepcopy(source), text, weight, tabular) != shaped(TTFont(path), text, weight, tabular):
                                shaping.append({"part": part, "weight": weight, "tabular": tabular, "text": text})
            # Same CSS family for both parts, then the unchanged generated fallback.
            fallback_family = config["original_family"] + " Fallback"
            fallback = next(rule for rule in baseline["fallback_rules"] if fallback_family in rule)
            css.append(fallback)
            css.append(f':root {{ {config["css_variable"]}: "{config["candidate_family"]}", "{fallback_family}"; }}')
            # Analyze independent costs without shipping extra intermediate variants.
            no_hint_bytes = sum(len(make_subset(source, config, points, False)) for points in (core, extended))
            families[key] = {"parts": parts, "total_bytes": sum(p["bytes"] for p in parts.values()),
                             "no_hint_total_bytes_at_same_axis_range": no_hint_bytes,
                             "unsupported_requested_codepoints": unicode_range(unsupported),
                             "shaped_geometry_mismatches_against_prepared_source": shaping}
        (folder / "fonts.css").write_text("/* INACTIVE CANDIDATE. Do not import before browser parity tests. */\n" + "\n\n".join(css) + "\n")
        (folder / "preloads.html").write_text("<!-- Review-only paths: fonts are not installed in public/fonts. -->\n" + "\n".join(preload) + "\n")
        for path in (folder / "fonts.css", folder / "preloads.html"):
            summary["candidate_files_sha256"][str(path.relative_to(ROOT))] = digest(path.read_bytes())
        pages = []
        for page in baseline["pages"]:
            points = set(page["characters"])
            potential_extended = [key for key, family in families.items()
                                  if points & range_points(family["parts"]["extended"]["unicode_range"])]
            pages.append({"route": page["route"], "baseline_preload_bytes": page["preload_bytes"],
                          "candidate_preload_bytes": core_total,
                          "baseline_eligible_bytes_upper_bound": page["eligible_font_bytes_upper_bound"],
                          "candidate_eligible_bytes_upper_bound": core_total + sum(families[k]["parts"]["extended"]["bytes"] for k in potential_extended),
                          "extended_families_eligible_from_server_text_only": potential_extended,
                          "actual_font_requests": None})
        summary["variants"][variant] = {"fonts": families, "preload_bytes": core_total, "pages": pages}
    write_json(REPORTS / "candidates.json", summary)
    with (REPORTS / "pages.csv").open("w", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(["variant", "route", "baseline_declared_preload_bytes", "candidate_declared_preload_bytes",
                         "baseline_static_eligibility_upper_bound", "candidate_static_eligibility_upper_bound",
                         "extended_families_statically_eligible", "browser_requests_verified"])
        for variant, data in summary["variants"].items():
            for page in data["pages"]:
                writer.writerow([variant, page["route"], page["baseline_preload_bytes"], page["candidate_preload_bytes"],
                                 page["baseline_eligible_bytes_upper_bound"], page["candidate_eligible_bytes_upper_bound"],
                                 ";".join(page["extended_families_eligible_from_server_text_only"]), "NO"])
    rows = ["# Measured font sizes and static page budgets", "",
            "Generated manually by `uv run scripts/optimize-fonts.py generate`.", "",
            "**Inactive candidates. Browser pixel diffs and actual font requests were not measured. Production savings: 0 bytes.**", "",
            "## Active font files", "",
            "| File | Family | Bytes | Glyphs | Encoded characters | Weight axis | Hint instructions |", "| --- | --- | ---: | ---: | ---: | --- | ---: |"]
    for face in baseline["faces"]:
        axis = face["axes"]["wght"]
        rows.append(f'| `{Path(face["asset"]).name}` | {face["family"]} | {face["bytes"]:,} | {face["glyphs"]} | {face["encoded_characters"]} | {axis[0]:g}–{axis[2]:g}, default {axis[1]:g} | {face["glyph_instruction_bytes"]} |')
    og = baseline["server_only_og_font"]
    rows += ["", "Each active WOFF2 has an 8-byte `gasp` table, policy `{65535: 15}`. Full tables, OpenType feature tags, cmaps, versions, hashes, fallback declarations and page preloads are in [baseline.json](baseline.json).", "",
             f'The server-only OG font is {og["bytes"]:,} bytes / {og["glyphs"]} glyphs. It is not downloaded as a web font and is unchanged.', "",
             "## Candidates", "",
             "| Variant | Family | Core bytes (preloaded) | Extended bytes (conditional) | Both files | Original Latin preload | Original all script files |", "| --- | --- | ---: | ---: | ---: | ---: | ---: |"]
    for variant, data in summary["variants"].items():
        for key, info in data["fonts"].items():
            faces = [face for face in baseline["faces"] if face["key"] == key]
            latin = next(face for face in faces if ".p." in face["url"])
            rows.append(f'| {variant} | {MANIFEST["fonts"][key]["original_family"]} | {info["parts"]["core"]["bytes"]:,} | {info["parts"]["extended"]["bytes"]:,} | {info["total_bytes"]:,} | {latin["bytes"]:,} | {sum(f["bytes"] for f in faces):,} |')
    root_preload = next(page["preload_bytes"] for page in baseline["pages"] if page["route"] == "/")
    rows += ["", "## Per-page budgets", "",
             f'The captured root HTML declares **{root_preload:,} bytes** of font preloads. All per-page declarations are recorded in baseline.json. Candidate core totals are:', ""]
    for variant, data in summary["variants"].items():
        saved = root_preload - data["preload_bytes"]
        rows.append(f'- {variant}: **{data["preload_bytes"]:,} bytes**, a hypothetical saving of {saved:,} bytes ({saved / root_preload:.2%}).')
    rows += ["", "[pages.csv](pages.csv) lists every captured route for each variant. The CSV contains declared preloads and conservative static eligibility budgets, not network measurements. Closed disclosures, hidden nodes, monospace text, and both families are included in the upper bounds.", "",
             "| Variant | Route | Active declared preload | Candidate declared preload | Active eligibility upper bound | Candidate eligibility upper bound |", "| --- | --- | ---: | ---: | ---: | ---: |"]
    examples = {"/", "/subscribe", "/privacy", "/admin/signin", "/ask-ai", "/bookmarks/ai", "/paid", "/p/00000000-0000-0000-0000-000000000001"}
    for variant, data in summary["variants"].items():
        for page in data["pages"]:
            if page["route"] in examples:
                rows.append(f'| {variant} | `{page["route"]}` | {page["baseline_preload_bytes"]:,} | {page["candidate_preload_bytes"]:,} | {page["baseline_eligible_bytes_upper_bound"]:,} | {page["candidate_eligible_bytes_upper_bound"]:,} |')
    rows += ["", "## Analytic regression probes (not pixel diffs)", "",
             "| Variant | Family | Largest coordinate delta (design units) | Largest advance delta (design units) | Shaped-run differences against prepared source |", "| --- | --- | ---: | ---: | ---: |"]
    for variant, data in summary["variants"].items():
        for key, info in data["fonts"].items():
            probes = [p for part in info["parts"].values() for p in part["geometry_against_active_subsets"]]
            rows.append(f'| {variant} | {MANIFEST["fonts"][key]["original_family"]} | {max(p["max_coordinate_delta_design_units"] for p in probes):.9f} | {max(p["max_advance_delta_design_units"] for p in probes):.9f} | {len(info["shaped_geometry_mismatches_against_prepared_source"])} |')
    rows += ["", "Coordinates use 1,000 units/em for both families. Weight-900 probes intentionally expose clamping in the requested 400–700 variant. Fractional outline and decomposed-accent differences remain blockers; they are not classified as harmless rounding. No content changes or page pixel-diff results are asserted.", ""]
    (REPORTS / "SIZES.md").write_text("\n".join(rows))
    print(json.dumps({key: {"preload_bytes": value["preload_bytes"],
                            "font_bytes": {k: f["total_bytes"] for k, f in value["fonts"].items()}}
                      for key, value in summary["variants"].items()}, indent=2))


def check():
    # Integrity checks can inspect the frozen pre-activation audit. Generation
    # still requires matching source hashes so it cannot reuse a stale corpus.
    baseline = load_inputs(verify_runtime=False)
    summary = json.loads((REPORTS / "candidates.json").read_text())
    for name, checksum in summary["candidate_files_sha256"].items():
        assert digest((ROOT / name).read_bytes()) == checksum, name
    for face in baseline["faces"]:
        assert digest((ROOT / face["asset"]).read_bytes()) == face["sha256"]
    for variant, setting in MANIFEST["variants"].items():
        folder = ASSETS / "candidates" / variant
        css = (folder / "fonts.css").read_text()
        for key, config in MANIFEST["fonts"].items():
            cmaps = []
            for part in ("core", "extended"):
                font = TTFont(folder / f"{key}-{part}.woff2")
                cmaps.append(set(font.getBestCmap()))
                expected = summary["variants"][variant]["fonts"][key]["parts"][part]
                assert unicode_range(font.getBestCmap()) == expected["unicode_range"]
                rule = next(r for r in re.findall(r"@font-face\s*\{[^}]+\}", css) if f"{key}-{part}.woff2" in r)
                declared = re.search(r"unicode-range:\s*([^;]+)", rule)[1]
                assert range_points(declared) == set(font.getBestCmap()), "CSS claims missing characters"
                original_display = next(face["font_display"] for face in baseline["faces"] if face["key"] == key)
                assert re.search(r"font-display:\s*([^;]+)", rule)[1] == original_display
                assert set(a.axisTag for a in font["fvar"].axes) == {"wght"}
                axis = font["fvar"].axes[0]
                assert [axis.minValue, axis.maxValue] == setting["weight_range"]
                assert all(axis.minValue <= instance.coordinates["wght"] <= axis.maxValue
                           for instance in font["fvar"].instances)
                assert font["name"].getDebugName(1) == config["candidate_family"]
                for record in font["name"].names:
                    if record.nameID not in (0, 13, 14):
                        assert "Source" not in record.toUnicode() and "Hanken" not in record.toUnicode(), "Unrenamed internal font name"
                if not setting["hinting"]:
                    assert not set(HINT_TABLES) & set(font.keys())
                else:
                    assert font["gasp"].gaspRange == {65535: 15}
            assert not cmaps[0] & cmaps[1], "Core/extended cmap overlap can force eager loading"
            family = config["candidate_family"]
            assert css.index(f"{key}-core.woff2") < css.index(f"{key}-extended.woff2") < css.index(config["original_family"] + " Fallback")
            assert css.count(f'font-family: "{family}"') == 2
    active_variant = MANIFEST.get("active_variant")
    if active_variant:
        folder = ASSETS / "candidates" / active_variant
        expected_css = (folder / "fonts.css").read_text().split("\n", 1)[1].replace('url("./', 'url("/fonts/')
        assert (ROOT / "app/fonts.css").read_text().split("\n", 1)[1] == expected_css, "Active CSS differs from the selected variant"
        for path in folder.glob("*.woff2"):
            assert (ROOT / "public/fonts" / path.name).read_bytes() == path.read_bytes(), path.name
        layout = (ROOT / "app/layout.tsx").read_text()
        assert 'import "./fonts.css"' in layout
        assert "next/font/" not in layout, "Old font loader still active"
        for key in MANIFEST["fonts"]:
            assert f'preload("/fonts/{key}-core.woff2"' in layout
            assert f'preload("/fonts/{key}-extended.woff2"' not in layout
        print(f"PASS: active {active_variant} CSS, font bytes, and core-only preload references.")
    else:
        for path in runtime_files():
            assert "fonts/candidates" not in path.read_text(), f"Candidate activated in {path}"
    assert "optimize-fonts" not in (ROOT / "package.json").read_text()
    print("PASS: hashes, names, axis limits, actual cmap ranges, fallback order, and hint-policy checks.")
    if baseline["runtime_hashes"] != runtime_hashes():
        print("NOTE: audit page budgets describe the frozen pre-activation source corpus; generation requires matching sources.")
    regressions = sum(row["changed_glyphs"] for variant in summary["variants"].values()
                      for font in variant["fonts"].values() for part in font["parts"].values()
                      for row in part["geometry_against_active_subsets"])
    print(f"KNOWN AUDIT DIFFERENCES: {regressions} non-identical glyph/weight probes across both variants; see candidates.json.")
    print("NOT VERIFIED: browser pixel parity, computed styles, and conditional network requests.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=("capture", "generate", "check"))
    parser.add_argument("--build", type=Path, default=ROOT / ".next")
    parser.add_argument("--additional-html", type=Path, help="Optional directory containing HTTP snapshots and routes.json")
    args = parser.parse_args()
    {"capture": lambda: capture(args.build, args.additional_html), "generate": generate, "check": check}[args.action]()
