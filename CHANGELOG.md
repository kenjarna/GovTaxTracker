# Changelog

## Unreleased
- Separated original downloads, published JSON and page previews while preserving public URLs.
- Separated offline data processing into services/data while retaining existing CLI commands.
- Moved the React app to the apps/web workspace and preserved root npm commands.
- Added offline repository discovery, scoped agent instructions, a versioned Indianapolis data contract, and local validation, publication and rollback commands.
- Published a public GitHub Pages preview and added automatic publication of verified main builds.
- Removed the retired iOS project and expanded ignore rules for local settings, caches and review media.
- Added a US coverage map with Indiana as the only available state and a state-level zoom with county boundaries and an Indianapolis city marker. Coverage labels and teal highlights describe data availability.

## React migration (PR #14)
- Toggle ascending and descending order from spending and contract headings. The headings replace the sort dropdown on desktop and mobile.
- Migrated the web interface to React and TypeScript with Vite. Use npm ci and npm run dev for local development.
- Added Vitest coverage and browser checks against the production build.

## Indianapolis prototype (PR #6)
- Moved review screenshots out of the source tree and into temporary PR artifacts.
- Fixed blank JPEG 2000 scans and enabled outside-click dismissal for the top dialog.
- Read archived contracts in a scrollable PDF dialog with zoom, page controls, fullscreen layout and optional new-tab access.
- Added contract quick views and direct PDF downloads for archived filings.

- Added the Indianapolis web explorer, transfer toggle, spending search and filing details.
- Archived Indiana Gateway source documents and added a local download library.
- Added offline reconciliation, browser checks and project tracking.
