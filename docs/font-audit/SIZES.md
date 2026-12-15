# Measured font sizes and static page budgets

Generated manually by `uv run scripts/optimize-fonts.py generate`.

**Historical pre-activation audit.** The retained-hints variant is now selected; see [activation details](../font-optimization.md). The tables and zero-savings statement below describe the original audit, not the current application. Browser pixel diffs and actual font requests remain unmeasured.

**At capture time: inactive candidates; production savings: 0 bytes.**

## Active font files

| File | Family | Bytes | Glyphs | Encoded characters | Weight axis | Hint instructions |
| --- | --- | ---: | ---: | ---: | --- | ---: |
| `20aee433927f7d4b-s.22-vwy_zcz7be.woff2` | Source Serif 4 | 18,036 | 87 | 55 | 200–900, default 400 | 0 |
| `256e1f7f180674ba-s.3_q_pmj-3v7pv.woff2` | Source Serif 4 | 36,628 | 185 | 106 | 200–900, default 400 | 0 |
| `be3bf58b83159894-s.0kupvvif_223v.woff2` | Source Serif 4 | 20,164 | 106 | 84 | 200–900, default 400 | 0 |
| `753b6407f468151f-s.11jlrhjosin9v.woff2` | Source Serif 4 | 13,400 | 172 | 115 | 200–900, default 400 | 0 |
| `292081311a6a8abc-s.3z1vcboutudqk.woff2` | Source Serif 4 | 42,040 | 373 | 276 | 200–900, default 400 | 0 |
| `68d403cf9f2c68c5-s.p.012bmydply3go.woff2` | Source Serif 4 | 50,952 | 331 | 231 | 200–900, default 400 | 0 |
| `91bd2e40df15814e-s.19s5evoqhirey.woff2` | Hanken Grotesk | 1,644 | 9 | 6 | 100–900, default 400 | 0 |
| `a63431c4ac64ea8b-s.386o_ri1vb0yv.woff2` | Hanken Grotesk | 9,364 | 152 | 114 | 100–900, default 400 | 0 |
| `8b4ed0a90d903ab5-s.44dak0sams9f0.woff2` | Hanken Grotesk | 19,572 | 266 | 199 | 100–900, default 400 | 0 |
| `c47649aa31f9e140-s.p.3lxpqujs87tck.woff2` | Hanken Grotesk | 34,664 | 268 | 222 | 100–900, default 400 | 0 |

Each active WOFF2 has an 8-byte `gasp` table, policy `{65535: 15}`. Full tables, OpenType feature tags, cmaps, versions, hashes, fallback declarations and page preloads are in [baseline.json](baseline.json).

The server-only OG font is 57,144 bytes / 608 glyphs. It is not downloaded as a web font and is unchanged.

## Candidates

| Variant | Family | Core bytes (preloaded) | Extended bytes (conditional) | Both files | Original Latin preload | Original all script files |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| retained-hints | Hanken Grotesk | 18,304 | 16,112 | 34,416 | 34,664 | 65,244 |
| retained-hints | Source Serif 4 | 24,252 | 31,164 | 55,416 | 50,952 | 181,220 |
| requested | Hanken Grotesk | 14,276 | 13,928 | 28,204 | 34,664 | 65,244 |
| requested | Source Serif 4 | 21,672 | 28,732 | 50,404 | 50,952 | 181,220 |

## Per-page budgets

The captured root HTML declares **85,616 bytes** of font preloads. All per-page declarations are recorded in baseline.json. Candidate core totals are:

- retained-hints: **42,556 bytes**, a hypothetical saving of 43,060 bytes (50.29%).
- requested: **35,948 bytes**, a hypothetical saving of 49,668 bytes (58.01%).

[pages.csv](pages.csv) lists every captured route for each variant. The CSV contains declared preloads and conservative static eligibility budgets, not network measurements. Closed disclosures, hidden nodes, monospace text, and both families are included in the upper bounds.

| Variant | Route | Active declared preload | Candidate declared preload | Active eligibility upper bound | Candidate eligibility upper bound |
| --- | --- | ---: | ---: | ---: | ---: |
| retained-hints | `/admin/signin` | 85,616 | 42,556 | 85,616 | 42,556 |
| retained-hints | `/ask-ai` | 85,616 | 42,556 | 85,616 | 42,556 |
| retained-hints | `/bookmarks/ai` | 85,616 | 42,556 | 226,784 | 89,832 |
| retained-hints | `/` | 85,616 | 42,556 | 85,616 | 42,556 |
| retained-hints | `/privacy` | 85,616 | 42,556 | 85,616 | 42,556 |
| retained-hints | `/subscribe` | 85,616 | 42,556 | 85,616 | 42,556 |
| retained-hints | `/paid` | 0 | 42,556 | 85,616 | 42,556 |
| retained-hints | `/p/00000000-0000-0000-0000-000000000001` | 0 | 42,556 | 85,616 | 42,556 |
| requested | `/admin/signin` | 85,616 | 35,948 | 85,616 | 35,948 |
| requested | `/ask-ai` | 85,616 | 35,948 | 85,616 | 35,948 |
| requested | `/bookmarks/ai` | 85,616 | 35,948 | 226,784 | 78,608 |
| requested | `/` | 85,616 | 35,948 | 85,616 | 35,948 |
| requested | `/privacy` | 85,616 | 35,948 | 85,616 | 35,948 |
| requested | `/subscribe` | 85,616 | 35,948 | 85,616 | 35,948 |
| requested | `/paid` | 0 | 35,948 | 85,616 | 35,948 |
| requested | `/p/00000000-0000-0000-0000-000000000001` | 0 | 35,948 | 85,616 | 35,948 |

## Analytic regression probes (not pixel diffs)

| Variant | Family | Largest coordinate delta (design units) | Largest advance delta (design units) | Shaped-run differences against prepared source |
| --- | --- | ---: | ---: | ---: |
| retained-hints | Hanken Grotesk | 0.000000000 | 0.000000000 | 8 |
| retained-hints | Source Serif 4 | 0.686274510 | 0.000000000 | 8 |
| requested | Hanken Grotesk | 59.000000000 | 83.000000000 | 8 |
| requested | Source Serif 4 | 38.000000000 | 37.000000000 | 6 |

Coordinates use 1,000 units/em for both families. Weight-900 probes intentionally expose clamping in the requested 400–700 variant. Fractional outline and decomposed-accent differences remain blockers; they are not classified as harmless rounding. No content changes or page pixel-diff results are asserted.
