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
python3 scripts/prepare.py
git diff --exit-code -- data/published/indy.json
npm run contracts
npm test
npm run build
(cd dist/data && sha256sum -c SHA256SUMS)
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

Share https://kenjarna.github.io/GovTaxTracker/ with anyone. The preview is public and includes site assets and the downloads listed in `apps/web/public-data.mjs`. Keep private material out of both. Restart Vite after changing static files or datasets. Each run stages a temporary copy, preserving the flat data URLs. The legacy site/data directory is excluded.

Pages serves the root of the gh-pages branch. Leave that setting in place. The Website checks workflow tests the production build under /GovTaxTracker/. On main it copies the verified artifact into gh-pages, explicitly requests a Pages build and verifies the public revision and homepage. PRs cannot publish. Do not edit gh-pages manually.

To retry, run Website checks from the Actions tab on main. For a rollback, revert the offending change through a PR. Publishing does not refresh the underlying Gateway snapshot.

## Independent checks

Use `npm run test:web` for UI fixture tests and `npm run test:producer` for publication tests. Both run offline after installation. See the [manual snapshot procedure](#manual-publication-and-recovery) before staging any data. Local snapshots are ignored by Git and excluded from the production build.

## Manual publication and recovery

Use Node 24 at the repository root after npm ci. Work only with reviewed files in a trusted local directory. No live refresh is part of these steps.

1. For the current fixture, rebuild with `python3 scripts/prepare.py` and check the source digests as in the checks above. For approved changes, edit the human-reviewed scope, dates and provenance in the fixture. Run `node scripts/fixture.mjs > /tmp/candidate.json`. Review the diff against packages/contracts/v1/manifest.json before accepting regenerated counts and hashes. Never redirect output into the input. Do not regenerate digests to conceal an unexplained mismatch.
2. Run `npm run contracts`, `npm run test:producer` and `npm run test:web`. To validate a separate candidate, use `npm run snapshot -- check /tmp/candidate.json data/published`. Use the same file and directory for publication.
3. Record the previous release ID from .publication/current.json if present. Run `npm run snapshot -- publish` for the checked-in fixture or `npm run snapshot -- publish /tmp/candidate.json data/published` for an approved candidate. The printed ID is the hash of the exact manifest bytes.
4. Readers load current.json once, then resolve manifest.json and its listed files under releases/&lt;release ID&gt;/. Never combine files from two snapshots. A failed validation leaves the previous pointer intact. For recovery run `npm run snapshot -- rollback PREVIOUS_ID`. This revalidates the prior manifest and every listed file before activation.

Use one operator at a time on a filesystem supporting atomic rename. Validated bytes are staged in .publication on the same filesystem, renamed into an immutable release directory, then activated by replacing the pointer. Repeated publishes of identical content reuse a verified release. An interrupted run may leave unreferenced files. Do not prune releases until #30 defines retention. This protocol addresses atomic visibility on a local filesystem. It provides no distributed locking or power-loss durability guarantee.

The ignored .publication directory only contains staged data. JSON fixtures live in data/published and originals in data/raw. Until #32, the browser and GitHub Pages continue consuming the reviewed files in Git. Production promotion requires separate review of the loader, immutable hosting paths, cache behavior, rollback and source links.

## Repository discovery

After npm ci, run these from the repository root in a Git checkout.

```sh
npm run discover -- apps/web/src/model.ts
npm run discover -- services/data/publication/publication.mjs
npm run discover -- indianapolis --depth 2
npm run discover -- '#35'
npm run --silent discover -- data/published/indy.json --json
```

The first query lists importers including tests and applicable instructions. The publication query lists the producer tests and CLI. The Indianapolis query follows Indianapolis reports to the JSON files. The issue query finds mentions in docs/status.md, including possible PR references. It does not check GitHub status. The last emits machine-readable edges and guide paths to stdout.

The index reads working copies of tracked files, including newly staged paths. It follows literal relative imports and re-exports in apps/web, services/data, scripts and tooling, plus v1 manifest entries. Each edge cites a line or JSON pointer. Depth counts hops in either direction from 1 through 5. Computed fetch paths, Python dependencies and test coverage require manual verification. No graph is saved.
