# Web font optimization

Status: **retained-hints variant activated at the user's request**. The root layout now imports `app/fonts.css` and preloads `/fonts/display-core.woff2` and `/fonts/reading-core.woff2`. The four files in `public/fonts/` are byte-identical deployment copies of `tools/fonts/candidates/retained-hints/`; `uv run scripts/optimize-fonts.py check` verifies those copies, the stylesheet, and preload references. The existing typography variables, fallback metrics, `font-display: optional`, synthesized italics, and 400–900 weight support are retained. Extended subsets are selected by the audited `unicode-range` rules and are not preloaded.

The two core preloads total **42,556 bytes**, down from the baseline's **85,616 bytes** (50.29% smaller). This is a declared asset budget, not a browser-measured transfer saving. Browser engines remain prohibited, so visual parity and actual conditional requests are unverified. The known Source Serif outline and decomposed-accent shaping differences below still apply. The 400–700 requested variant remains inactive.

The audit data and the remaining sections below are a **frozen pre-activation record**, including statements about inactive candidates, original font files, activation blockers and zero production savings at the time of that audit. `check` validates both archived artifacts and the active deployment copies; it reports the historical corpus separately. `generate` still rejects changed runtime sources. To regenerate that historical comparison, use the original baseline source/build in a separate checkout; do not capture the newly activated fonts over the archived Google-font baseline.

The baseline was built from commit `606046d4c23e820b4d6d24a2998309e57e6ce3a1`. The audit records hashes of every runtime content/style source and every captured HTML document. Generation fails if those runtime sources have changed. This prevents comparing candidates against different content.

## Measurements

- [Size tables](font-audit/SIZES.md): every active WOFF2's size, glyph count, and weight axis; core/extended candidate sizes; sample page budgets; analytic regression probes.
- [Baseline inventory](font-audit/baseline.json): all ten files' glyph/cmap counts, features, axes, table sizes, hinting, checksums, versions and CSS; every page's exact font preload URLs and byte totals; source style evidence, including inline styles.
- [Per-page CSV](font-audit/pages.csv): both variants across all 85 captured routes.
- [Candidate analysis](font-audit/candidates.json): per-file metadata, glyph geometry comparisons, shaping probes, candidate hashes, and page budgets.
- [Pinned inputs and generated files](../tools/fonts/): upstream fonts, frozen active subsets, licenses, manifest, and eight generated candidate WOFF2 files.

The two active Latin preloads total **85,616 bytes on 83 of 85 captured routes**: Source Serif 4 **50,952** and Hanken Grotesk **34,664**. The HTTP snapshots of `/paid` and the private-preview loading shell declare no font preloads. All script subsets on disk total 181,220 and 65,244 bytes respectively; these totals are **not** a normal page's download cost. The separate 57,144-byte Hanken bold TTF is used by the server's OG image renderer, contributes no web-font request, and is unchanged.

There are 82 built HTML routes plus HTTP snapshots of `/paid`, the `/admin/writing` alias, and a representative private-preview loading shell. No owner session was used. Signed-in desk content, subsequent chat responses, payment-reference outcomes, open drawers and edited drafts were not rendered or network-measured.

`preload_bytes` means bytes named by HTML preload declarations, not a measured transfer. Candidate preload columns model installing the proposed global core preloads, including on the two snapshots that currently declare none; those two rows would increase declared preload bytes rather than save them. Static conditional budgets intentionally count both font families and characters in closed disclosures, hidden markup, placeholders, and monospace sections. They are **upper bounds**, not computed font matching or waterfall results. The CSV and JSON explicitly leave actual browser requests unmeasured. In particular, the extended files' conditional loading has not been confirmed in a browser.

## What the site uses

The source census covers `app/`, `components/`, `lib/`, `content/` and `mdx-components.tsx`, including the bookmark archive, MDX classes, SVG presentation attributes, inline `fontWeight`/`fontFamily`, and the emitted stylesheet. It retains the union of page text and non-ASCII source characters, plus case transformations and canonical decompositions. This is intentionally conservative; it is not an assertion that every retained character is initially visible.

- Explicit normal weights are **400, 500, 600, 650, 700**. `650` is the `.blog-prose strong` override. Inline SVG text uses `600`; some SVG components explicitly use the system monospace stack and other SVG text inherits the web font. The script inventories both rather than assuming every SVG uses the same font.
- Both served families have only `wght`: Hanken **100–900**, Source Serif **200–900**, both default **400**. Neither served family has an italic/slant axis or a separate italic face. Italics, including bold within italics, are synthesized today; adding upstream italic fonts would change rendering and is not proposed.
- The preflight rule `b,strong { font-weight: bolder }` remains active. Dynamic chat Markdown can put bold text inside an already bold heading and legitimately request **900**, even though the authored numeric declarations stop at 700. The retained-hints candidate therefore keeps **400–900**; the requested **400–700** variant is explicitly unsafe for that state.
- Source Serif's upstream TTF has `opsz=8–60`, default 20, but the served Google subsets have already been instanced at **14**. At weight 400, capital A advances **712** units in the active font, versus **664** at upstream optical size 20. Pinning to 14 reproduces the active default geometry; blindly using the upstream default would change layout. There is no remaining served optical axis for CSS to override.
- CSS enables `tabular-nums`; `kern`, `liga`, `ccmp`, `locl`, `mark`, and `mkmk` support normal shaping. Source Serif's `tnum` is requested in the manifest. FontTools removes the identity substitution after subsetting; generated digits still have the same tabular advances in both normal and `tnum` probes. Hanken has no `tnum` feature in the active file; its default digits are retained. Unused stylistic, small-cap, fraction, proportional-number and superior/inferior alternatives are excluded. Actual surviving tags are recorded per output file, rather than assumed from command-line options.
- No applied `hyphens: auto` declaration exists in the emitted CSS. A `-webkit-hyphens: none` string occurs only in a Tailwind `@supports` condition. **Neither active family actually maps U+2010**, despite broad declared punctuation ranges. U+2010 is considered by the retention rule but stays in the existing system fallback; inventing a glyph for it would change today's rendering.
- CSS uses system monospace for code and selected diagrams. Neither active family maps CJK ideographs/Hangul. Candidates add no CJK glyphs and keep the same fallback definitions and ordering. The actual OS-selected CJK face is not browser-verified.

## Candidate layout and bytes

Each family has exactly two files per variant. The core has supported ASCII, common quotes/dashes/ellipsis, NBSP, middle dot, list bullet, and needed combining marks. Middle dots and list markers matter even on otherwise ASCII pages. The extended file holds remaining used characters plus supported Latin-1 and Latin Extended-A. Character sets are disjoint, and each emitted `unicode-range` is generated from, and checked against, the reopened file's **actual cmap**, with no claimed holes.

The active fonts already lack some printable characters in the requested Latin blocks: Hanken U+017F; Source Serif U+012C, U+012D, U+0132, U+0133, U+0166, U+0167. Those remain fallback characters rather than being added from upstream. Controls absent from the original cmaps are not manufactured either. Full unsupported sets are recorded in the candidate analysis.

| Candidate | Hanken core / extended | Source Serif core / extended | Both core preloads | Hypothetical preload saving |
| --- | ---: | ---: | ---: | ---: |
| Retained hints, 400–900 | 18,304 / 16,112 | 24,252 / 31,164 | **42,556** | **43,060 bytes / 50.29%** |
| Requested, no hints, 400–700 | 14,276 / 13,928 | 21,672 / 28,732 | **35,948** | **49,668 bytes / 58.01%** |

Both halves use one CSS family name. The existing generated fallback face is defined after both halves, and appears **once, after that family**, in the variable's family list. There is no separate core-family/fallback-family/extended-family stack that could intercept extended characters. Generated preload snippets name only the two core files. These are review-only paths; nothing has been installed at `/fonts/`.

Fetching both extended files would bring the retained-policy total to **89,832 bytes**, versus 78,608 for the requested variant. Those totals must be compared with the old subsets actually needed by that page, not automatically with the old Latin preload total. For example, both new extended files together can cost 4,216 more bytes than the old Latin-only preloads if the page only needs characters already in those old Latin files. Actual request verification remains essential.

The conservative static model flags that **+4,216-byte upper-bound regression** on `/blog/understanding-ai-models`, `/blog/whats-for-dinner`, and `/blog/when-is-paperwork-worth-a-startup`: 85,616 → 89,832 bytes. This counts both families even where only one may render the relevant characters; it is not a measured network regression. Seventy captured routes have core-only server text under the model, and fifteen are extended-eligible.

## Regressions and deviations; why these are inactive

**No before/after page pixel diffs were run. Changed-pixel counts are unknown, not zero.** Browser engines were explicitly prohibited during this task. No screenshot, CJK fallback raster comparison, cold-cache test, computed-style census or conditional network assertion is fabricated. The active application remains the baseline, so no candidate regression is exposed to visitors.

There are additional analytic blockers even before a browser comparison:

1. Generic axis re-instancing expands and quantizes some live IUP variation deltas. The retained-hints path instead moves the lower bound to the existing default, preserves the unchanged positive normalization map, and removes only negative tuples that are zero throughout the retained interval. This eliminates Hanken encoded-glyph geometry/advance differences in all sampled weights. Source Serif still differs from active encoded glyph geometry by up to **0.686274510** design units after upstream optical-size instancing, while encoded-character advance widths match. At 32.8px, the latter is approximately 0.0225px of outline displacement, which can affect edge pixels. It is **not** classified as harmless rounding. The source version string matching the active font did not guarantee identical variation data.
2. Decomposed-accent shaped-run probes differ at some intermediate weights. The script compares positioned, decomposed contours and advances, not glyph IDs: composition into one glyph versus a base-plus-mark sequence alone is not treated as a difference. The remaining differences are listed in JSON. Cross-file grapheme matching and kerning still require browser tests.
3. The 700 ceiling clamps valid 900-weight states. The largest measured advance differences in weight-900 probes are **83** design units for Hanken and **37** for Source Serif. This can change widths and line breaks. Keeping the wider range, current raster policy, and original positive variation data costs **6,608 core-preload bytes / 11,224 bytes across all four candidate files** relative to the requested variant. A smaller generic wide-range experiment used 37,124 core bytes but introduced up to 0.5 design units of Hanken outline drift; preserving its live variation data is preferred to that unapproved change.
4. The active web subsets have **zero glyph hint instruction bytes** and no `fpgm`, `prep` or `cvt ` tables. Their remaining `gasp` table controls rasterization policy. FontTools’ no-hint option, including removal of that table, at the same retained 400–900 range makes the Brotli output **96 bytes larger for Hanken and 4 bytes smaller for Source Serif**. Retaining the current policy therefore saves **92 bytes net** while avoiding an unverified rasterization-policy change. The requested variant removes it as a separately inspectable experiment; it is not the default.
5. FontTools can leave sparse in-memory `gvar` entries after instancing. The script saves and reopens intermediates and final files before checking actual cmap coverage, names, axes, policy tables and glyph geometry. It also checks the resulting feature lists rather than claiming a requested tag necessarily survived.

Because no candidate was activated, the 83 routes with both current preloads still declare **43,060 more preload bytes than the retained-hints candidate**, or **49,668 more than the requested candidate**. Those are the potential savings deliberately left unrealized to preserve the current site. No approval for visual differences is assumed.

Both modified families are internally renamed to **Portfolio Display** and **Portfolio Reading**. Source Serif's embedded copyright declares the Reserved Font Name **Source**. Original copyright/license records are retained, but family, full, unique, PostScript, typographic-family and variable-prefix names are changed. Both complete OFL licenses accompany the pinned inputs. The original server-side OG font is untouched.

## Run by hand

Nothing is added to `package.json`, Next config, deployment workflows or build hooks. FontTools, Brotli and HarfBuzz are pinned in the script's PEP 723 metadata and are tooling dependencies only.

```sh
# Reuse the checked-in baseline and source files without rebuilding/fetching fonts:
uv run scripts/optimize-fonts.py generate
uv run scripts/optimize-fonts.py check
```

`check` validates artifact integrity and reports activation blockers. Its structural PASS is **not** rendering approval. It prints missing browser verification explicitly.

The first `uv run` can download the pinned Python tooling. Font inputs are vendored; generation itself performs no font/network fetches.

After content or style changes, refresh the baseline manually:

```sh
pnpm build
uv run scripts/optimize-fonts.py capture
uv run scripts/optimize-fonts.py generate
uv run scripts/optimize-fonts.py check
```

This captures built routes. To repeat the three additional HTTP snapshots used here, start the baseline separately with `pnpm start`, then:

```sh
mkdir -p /tmp/portfolio-font-pages
curl --fail --location http://localhost:3000/paid --output /tmp/portfolio-font-pages/paid.html
curl --fail --location http://localhost:3000/admin/writing --output /tmp/portfolio-font-pages/writing.html
curl --fail --location http://localhost:3000/p/00000000-0000-0000-0000-000000000001 --output /tmp/portfolio-font-pages/preview.html
```

Create `/tmp/portfolio-font-pages/routes.json` containing:

```json
{
  "/paid": "paid.html",
  "/admin/writing": "writing.html",
  "/p/00000000-0000-0000-0000-000000000001": "preview.html"
}
```

Then use `capture --additional-html /tmp/portfolio-font-pages` before `generate`. The preview captures a loading shell, not a signed-in article.

Rerun after any published article/bookmark change, new API-authored content or UI copy, new styles/components/weights/features/languages, font or Next upgrades, and rich-editor or chat-renderer changes. Dynamic content is not bounded by this corpus. New styles outside 400–700, or newly needed glyphs outside the retained set, require reviewing the manifest and possibly updating pinned inputs. Source checksum changes must be deliberate.

## Gate before any activation

Fix or explicitly approve every analytic difference first. With browser testing authorized, build baseline and candidate from the same content/API snapshot; compare the same OS/browser, viewport, DPR and font-ready state with animations/time-dependent content controlled. Require zero unexplained changed pixels. Include mobile and desktop, cold-cache and warm-font states, closed and open disclosures, and:

- Code and mixed fonts: `/blog/understanding-ai-models`; interactive diagrams with explicit monospace and inline 600 overrides.
- Italics and nested bold: `/blog/when-ai-can-build-the-app`, `/blog/if-i-were-a-software-intern-today`, and dynamic chat/editor combinations at 650/700/900.
- Accents and decompositions: bookmark excerpts and identical isolated Latin-1/Extended-A/NFD samples in both families.
- CJK: identical Chinese, Japanese and Korean samples, confirming the same system fallback face and output.
- Standard serif UI and desk: `/privacy`, `/subscribe`, signed-in posts/newsletters/contact states and portals with their own font rules.

Only then test actual core preloads, extended-file requests for accented/Greek/Cyrillic cases, the absence of extended requests for core-only cases, and grapheme/kerning behavior across subset boundaries. Adding a temporary specimen must use identical content in both builds and existing typography rules. Any pixel difference needs a specific explanation and approval or a fix; numerical smallness is not a waiver.

Embedding cores in global CSS and idle precaching are deferred, as requested.

References: [FontTools subsetting](https://fonttools.readthedocs.io/en/latest/subset/), [partial variable instancing](https://fonttools.readthedocs.io/en/latest/varLib/instancer.html), [SIL OFL reserved-name FAQ](https://openfontlicense.org/ofl-faq/), and the local installed Next font-module guide. These inform the tooling; they are not substitutes for the missing browser evidence.
