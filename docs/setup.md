# Installation and checks

Use Git, Python 3.10+ and a modern browser. Clone the repository and switch to the PR branch when reviewing unmerged work.

```sh
git clone https://github.com/kenjarna/GovTaxTracker.git
cd GovTaxTracker
python3 -m http.server 8000 --directory site
```

Open http://localhost:8000 in the browser. Opening index.html directly prevents local JSON loading. Stop with Ctrl+C. There is no build step or service other than the file server.

## Verification

From the repository root in a second terminal, use GNU sha256sum on Linux or shasum -a 256 on macOS.

```sh
(cd site/data && sha256sum -c SHA256SUMS)
python3 scripts/prepare.py
git diff --exit-code -- site/data/indy.json
```

The optional browser tests need Playwright and Chromium. Use the system Chromium at /usr/bin/chromium if present. Otherwise install Playwright's browser.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install playwright
python -m playwright install chromium
python scripts/smoke.py
```

The test expects the server on port 8000 and writes temporary screenshots to /tmp. It checks both viewport sizes, exact transfer totals, paging, search, an amendment and the bytes of all seven downloads.
