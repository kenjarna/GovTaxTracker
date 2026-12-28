# GovTaxTracker

[Open the public site](https://kenjarna.github.io/GovTaxTracker/) · [Explore contracts](https://kenjarna.github.io/GovTaxTracker/#contracts)

Explore Indianapolis public spending and vendor filings in a free, responsive website. Use the chart to open a category, search a fund or vendor, and inspect the underlying documents under **Sources**.
Click or tap a column heading to sort. Select it again to reverse direction.

[Project status](docs/status.md) · [Install and test](docs/setup.md) · [Changelog](CHANGELOG.md) · [Milestones](https://github.com/kenjarna/GovTaxTracker/milestones) · [Open issues](https://github.com/kenjarna/GovTaxTracker/issues)

Start on the US map and select Indiana to zoom into its counties, then select Indianapolis for city records. Use `#overview` to skip the map.

[Repository discovery](docs/setup.md#repository-discovery) · [Manual publication](docs/setup.md#manual-publication-and-recovery)

The `services/data` workspace prepares saved reports and validates local releases. Run `npm run test:producer` to check it independently.

## Quick start

Use Node.js 24 and npm from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. Run `npm test` for Vitest and `npm run build` for TypeScript checks and a static production build in `dist/`. No database, API keys or Gateway calls are required.

React Router preserves hash links like `#contracts`. React components and typed financial calculations live in `apps/web/src/`. TanStack Table handles filtering, sorting and pagination. The PDF reader loads its local decoder assets on demand. Vite combines `site/` assets with reviewed downloads from `data/`. See [snapshot provenance](docs/sources.md).

## Data

[Indiana Gateway for Government Units](https://gateway.ifionline.org/) publishes the financial reports and vendor filings. This independent prototype uses a frozen snapshot. The [source notes](docs/sources.md) explain coverage and calculations. The 14 contract filings are a sample from a different year than the financial report. They cannot establish payments.

## Contributing

Pick a milestone issue, create a branch, run the checks and open a pull request linking the issue. Update the status report, changelog and affected instructions in the same PR. See [working conventions](AGENTS.md).

In Contracts, click the eye to inspect a filing. Search for Schmidt to try the first-page previews and PDF downloads. Use the document icon to read the full PDF in place. Scroll or use the page arrows, adjust zoom, and expand the viewer on desktop. New tab opens the original PDF. Click the shaded backdrop or close with Escape or × to resume your search. Gray icons mark unavailable documents.
