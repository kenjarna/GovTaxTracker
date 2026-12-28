# GovTaxTracker

Explore Indianapolis public spending and vendor filings in a free, responsive website. Use the chart to open a category, search a fund or vendor, and inspect the underlying documents under **Sources**.

[Project status](docs/status.md) · [Install and test](docs/setup.md) · [Changelog](CHANGELOG.md) · [Milestones](https://github.com/kenjarna/GovTaxTracker/milestones) · [Open issues](https://github.com/kenjarna/GovTaxTracker/issues)

## Quick start

From the repository root run `python3 -m http.server 8000 --directory site` and open http://localhost:8000. No database, API key, package installation or Gateway requests are needed. Serve only the site directory. The original SwiftUI scaffold is inactive and excluded from the site.

## Data

[Indiana Gateway for Government Units](https://gateway.ifionline.org/) publishes the financial reports and vendor filings. This independent prototype uses a frozen snapshot. The [source notes](docs/sources.md) explain coverage and calculations. The 14 contract filings are a sample from a different year than the financial report. They cannot establish payments.

## Contributing

Pick a milestone issue, create a branch, run the checks and open a pull request linking the issue. Update the status report, changelog and affected instructions in the same PR. See [working conventions](AGENTS.md).

In Contracts, click the eye to inspect a filing. Search for Schmidt to try the first-page previews and PDF downloads. Use the document icon to read the full PDF in place. Scroll or use the page arrows, adjust zoom, and expand the viewer on desktop. New tab opens the original PDF. Click the shaded backdrop or close with Escape or × to resume your search. Gray icons mark unavailable documents.
