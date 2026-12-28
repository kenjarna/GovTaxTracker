# ADR 0002 · Versioned local publication

**Proposed for review** · [#40](https://github.com/kenjarna/GovTaxTracker/issues/40)

## Decision and ownership

Start with [JSON Schema 2020-12](../../packages/contracts/v1/manifest.schema.json) because producer and consumer exchange files. Add OpenAPI when an HTTP service has approved endpoints, failure semantics and a deployment owner (#36, #37). The local publisher does not run a server, contact Gateway or change the Pages deployment.

| Boundary | Accountable party | Verification |
|---|---|---|
| Source and normalization (#29) | Data owner | Review rights, redaction, row identity, units, dates, corrections, totals and manual upload approval. Preserve original files. |
| Schema and [fixture](../../packages/contracts/v1/manifest.json) | Data and UI reviewers together | Confirm meaning, version and compatibility. Run both test suites. |
| Release (#32) | Publication owner | Validate artifacts, activate one release, retain prior releases and record the digest for rollback. |
| Registry and rendering (#22, #25) | UI owner | Resolve one jurisdiction, report kind and year. Reject unknown combinations. Show scope, provenance and freshness separately. |

## Version 1 pilot

The schema root describes a manifest. Its definitions cover jurisdiction, report, provenance, freshness, errors, the pointer and both complete row arrays. A stable ID identifies the reporting entity. County FIPS codes describe geographic coverage and may be empty or multiple. They never confer financial coverage. Indianapolis Consolidated City has a 2025 spending report and a partial 2026 contracts sample. No Marion County report is implied.

The fixture preserves existing formats. Spending is integer cents. Contract estimates are formatted USD strings. Amendments may replace earlier estimates. Neither estimates nor the presence of a PDF establish payments. The report tuple is unique. A missing tuple is unavailable. Coverage describes completeness independently of the freshness status. The asOf date records snapshot review, not the last upstream update. Unknown refresh timestamps stay null. Do not infer current data from a successful build.

Validation checks declared shapes, FIPS consistency, report references, file names, row counts and SHA-256 digests. It cannot prove a source is authentic or that every row belongs to the declared year and unit. The producer must reconcile that before approval. The CLI fails with a nonzero exit and a JSON error on stderr. INVALID_MANIFEST covers metadata, INVALID_REPORT covers row or integrity errors, and UNAVAILABLE covers missing or inaccessible inputs.

## Compatibility

Pin version 1.0.0 exactly. Treat its schema as immutable once merged. The CI guard rejects editing or deleting an existing schema. Publish new schema files alongside it. Patch releases clarify documentation. Minor versions permit optional additions with unchanged meanings. Removals, required additions, new units, incompatible enums, altered date formats and changed identifier semantics require a major version. Strict readers reject unrecognized versions and fields.

For migration, add old and new fixtures and consumer support first. Run both against the producer. Stage the new version, compare scope and financial totals, then change the active pointer. Keep old releases for rollback and serve the previous format until all known readers have migrated and at least one successful release cycle has passed. Record deprecation in the changelog and obtain both owners' approval before retiring readers. Never reinterpret an old digest.

## Manual publication and recovery

Use Node 24 at the repository root after npm ci. Work only with reviewed files in a trusted local directory. No live refresh is part of these steps.

1. For the current fixture, rebuild with `python3 scripts/prepare.py` and check the source digests as in [setup](../setup.md). For approved changes, edit the human-reviewed scope, dates and provenance in the fixture. Run `node scripts/fixture.mjs > /tmp/candidate.json`. Review the diff against packages/contracts/v1/manifest.json before accepting regenerated counts and hashes. Never redirect output into the input. Do not regenerate digests to conceal an unexplained mismatch.
2. Run `npm run contracts`, `npm run test:producer` and `npm run test:web`. To validate a separate candidate, use `npm run snapshot -- check /tmp/candidate.json site/data`. Use the same file and directory for publication.
3. Record the previous release ID from .publication/current.json if present. Run `npm run snapshot -- publish` for the checked-in fixture or `npm run snapshot -- publish /tmp/candidate.json site/data` for an approved candidate. The printed ID is the hash of the exact manifest bytes.
4. Readers load current.json once, then resolve manifest.json and its listed files under releases/&lt;release ID&gt;/. Never combine files from two snapshots. A failed validation leaves the previous pointer intact. For recovery run `npm run snapshot -- rollback PREVIOUS_ID`. This revalidates the prior manifest and every listed file before activation.

Use one operator at a time on a filesystem supporting atomic rename. Validated bytes are staged in .publication on the same filesystem, renamed into an immutable release directory, then activated by replacing the pointer. Repeated publishes of identical content reuse a verified release. An interrupted run may leave unreferenced files. Do not prune releases until #30 defines retention. This protocol addresses atomic visibility on a local filesystem. It provides no distributed locking or power-loss durability guarantee.

The ignored .publication directory only contains staged data. Existing static JSON fixtures, PDFs and archive downloads remain in site/data. Until #32, the browser and GitHub Pages continue consuming the reviewed files in Git. Production promotion requires separate review of the loader, immutable hosting paths, cache behavior, rollback and source links.
