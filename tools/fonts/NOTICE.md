# Font provenance and licenses

`upstream/hanken-grotesk.ttf` and `upstream/source-serif-4.ttf` are unmodified, pinned Google Fonts inputs. Their exact upstream URLs and SHA-256 values are in [manifest.json](manifest.json). Their complete licenses are [HankenGrotesk-OFL.txt](upstream/HankenGrotesk-OFL.txt) and [SourceSerif4-OFL.txt](upstream/SourceSerif4-OFL.txt).

`baseline/` contains the original, unmodified Google/Next WOFF2 subsets from the audited production build. Copyrights and license URLs are also embedded in their name tables; the matching complete licenses accompany them in `upstream/`.

Source Serif's embedded copyright is: © 2014 - 2021 Adobe Systems Incorporated (http://www.adobe.com/), with Reserved Font Name ‘Source’.

`candidates/` contains modified subsets under the same OFL, internally renamed Portfolio Display and Portfolio Reading. Original copyright/license records are preserved. The retained-hints variant is activated through byte-identical copies in `public/fonts/` and the derived `app/fonts.css`. The requested variant remains inactive. Neither variant is pixel-verified. See [activation and audit details](../../docs/font-optimization.md).
