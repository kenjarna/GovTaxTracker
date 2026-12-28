# Project status

Last reviewed 2026-12-28 · Indianapolis prototype merged in [#6](https://github.com/kenjarna/GovTaxTracker/pull/6). React migration merged in [#14](https://github.com/kenjarna/GovTaxTracker/pull/14). [Public preview](https://kenjarna.github.io/GovTaxTracker/) published from dd294c1. **Issue [#18](https://github.com/kenjarna/GovTaxTracker/issues/18)** adds automatic publication after checks pass on main.

## Developer tooling

Reviewed downloads (#44) are staged from `data/raw`, `data/published` and `data/previews` at the existing public `data/` URLs.

Offline processing runs in the `services/data` workspace (#43). The scripts directory keeps the existing command entry points and independent browser checks.

The React app is an npm workspace under `apps/web` (#42). Root commands still build to `dist/` and use the shared `site/` assets.

Offline discovery and scoped agent instructions (#35) cover the current checkout. Local publication and rollback (#40) use the versioned manifest. The live app still consumes committed data.

## React and TypeScript migration
- [#16](https://github.com/kenjarna/GovTaxTracker/issues/16) Retire the iOS scaffold and exclude local development artifacts.
- [#15](https://github.com/kenjarna/GovTaxTracker/issues/15) Use column headings on desktop and mobile to sort records by name, fund, signing date or amount in both directions.

- [#12](https://github.com/kenjarna/GovTaxTracker/issues/12) Vite, React Router, TanStack Table and strict TypeScript for the app. The existing PDF.js canvas controller stays in JavaScript.
- [#13](https://github.com/kenjarna/GovTaxTracker/issues/13) Verify exact financial totals with Vitest and run browser checks against dist. CI retains PR screenshots for 14 days.

## Resume here
- [#20](https://github.com/kenjarna/GovTaxTracker/issues/20) Select Indiana from the landing map, then select the Indianapolis marker or city link. Teal denotes available records; county boundaries do not imply county-level coverage. Overview remains a shortcut. Drill-down merged in PR #21.

1. Check [open pull requests](https://github.com/kenjarna/GovTaxTracker/pulls) and [milestone progress](https://github.com/kenjarna/GovTaxTracker/milestones). GitHub tracks merge and issue closure.
2. Follow [setup](setup.md). Open Overview, toggle transfers and select a category. Search Contracts for Schmidt and compare the PDFs.
3. Review phone and desktop layouts before expanding coverage.

## Merged prototype
- [#11](https://github.com/kenjarna/GovTaxTracker/issues/11) Keep review media on PRs. Screenshot artifacts expire after 14 days.
- [#10](https://github.com/kenjarna/GovTaxTracker/issues/10) Restored scanned contract images and added outside-click dismissal for the reader and quick view.
- [#9](https://github.com/kenjarna/GovTaxTracker/issues/9) In-page contract reader. New tab from #8 remains available in the toolbar.
- [#7](https://github.com/kenjarna/GovTaxTracker/issues/7) Contract actions. All 14 filings have quick views. Two have archived PDFs.

- [#1](https://github.com/kenjarna/GovTaxTracker/issues/1) Local files and verified 861-row city extract.
- [#2](https://github.com/kenjarna/GovTaxTracker/issues/2) Overview, spending, filings, record details and source library.
- [#3](https://github.com/kenjarna/GovTaxTracker/issues/3) Documentation, browser tests and CI.

Local checks passed at widths of 375 and 1366 pixels. The Sources screen serves the archived files directly.

## Next milestone

- [#4](https://github.com/kenjarna/GovTaxTracker/issues/4) Find evidence for actual payments. No contract-to-payment relationship has been established.
- [#5](https://github.com/kenjarna/GovTaxTracker/issues/5) Review coverage and plan snapshot refreshes. No automated ingestion.

Revenue, department comparisons, historical charts, hosting and native apps remain outside the pilot.
