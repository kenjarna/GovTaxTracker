# Installation and checks

Use Git, Node.js 24 with npm, Python 3.10+ for checks and a modern browser. Clone the repository and switch to the PR branch when reviewing unmerged work.

```sh
git clone https://github.com/kenjarna/GovTaxTracker.git
cd GovTaxTracker
npm ci
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173). Stop with Ctrl+C. The development server reloads component changes. Serve only the generated dist directory for production.

## Verification

From the repository root in a second terminal, use GNU sha256sum on Linux or shasum -a 256 on macOS.

```sh
(cd site/data && sha256sum -c SHA256SUMS)
python3 scripts/prepare.py
git diff --exit-code -- site/data/indy.json
npm run contracts
npm test
npm run build
npm run preview -- --strictPort
```

Leave preview running and use another terminal at the repository root. The optional browser tests need Playwright and Chromium. Use the system Chromium at /usr/bin/chromium if present. Otherwise install Playwright's browser.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install playwright
python -m playwright install chromium
python scripts/smoke.py
```

The test expects the server on port 4173 (override with SITE_URL including a trailing slash) and writes temporary screenshots to /tmp. It checks both viewport sizes, exact transfer totals, paging, search, an amendment and the bytes of all seven downloads.

## PDF reader

The static site serves Mozilla PDF.js 5.4.624 locally under site/vendor/pdfjs. The two minified modules come from the build directory of the pdfjs-dist npm package. Keep both modules, the complete wasm directory (including OpenJPEG and its fallback), and their licenses together when updating. PDF.js needs no additional install. Rendering targets the two scanned PDFs. For accessible document tools or unsupported browsers, choose New tab or Download.

To test, search Contracts for Schmidt and click the document icon. Check page navigation, zoom, expanded desktop layout and Escape. The same two results should remain. The phone layout fills the viewport automatically.

## Review screenshots

For pull requests, download the pr-review artifact from the Website checks run. It contains desktop and mobile screenshots for 14 days. Attach walkthroughs directly to the PR or link the artifact. Keep demo files out of Git.

## GitHub Pages

Share https://kenjarna.github.io/GovTaxTracker/ with anyone. The preview is public and includes all files in site/, including downloadable records. Only put public material there.

Pages serves the root of the gh-pages branch. Leave that setting in place. The Website checks workflow tests the production build under /GovTaxTracker/. On main it copies the verified artifact into gh-pages, explicitly requests a Pages build and verifies the public revision and homepage. PRs cannot publish. Do not edit gh-pages manually.

To retry, run Website checks from the Actions tab on main. For a rollback, revert the offending change through a PR. Publishing does not refresh the underlying Gateway snapshot.

## Independent checks

Use `npm run test:web` for UI fixture tests and `npm run test:producer` for publication tests. Both run offline after installation. See the [manual snapshot procedure](adr/0002-publication.md) before staging any data. Local snapshots are ignored by Git and excluded from the production build.
