# ADR 0001 · Repository boundaries and migration

**Proposed for maintainer review** · [#33](https://github.com/kenjarna/GovTaxTracker/issues/33) and [#34](https://github.com/kenjarna/GovTaxTracker/issues/34)

## Recommendation

Keep one repository. Start with modules and versioned files. Introduce npm workspaces when two JavaScript packages need independent build commands. Leave the backend language open. Today the Python extractor and Node validator run locally without a cloud account.

| Criterion | Modular monorepo | Separate repositories | Git submodules |
|---|---|---|---|
| Atomic changes | One PR tests both sides | Stage versions across PRs | Publish children before updating parent pointers |
| Releases | Separate component workflows | Independent releases | Child releases plus parent pin updates |
| CI | Shared setup and cross-contract suite | Duplicate setup and integration checkout | Recursive checkout and child credentials |
| Pinning | Shared JS lockfile, separate producer lock if needed | Package versions and artifact digests | Commit pins plus package locks |
| Setup | One clone, selective installs | Multiple clones or published fixtures | Recursive init and detached HEAD pitfalls |
| Agent context | Scoped instructions and paths | Narrow context, less integration visibility | Separate histories and extra parent context |
| Parallel work | Coordinate lockfiles and schema edits | Fewer file conflicts, more release coordination | Independent edits, parent pointer conflicts |

The monorepo costs some CI coordination but lets us review both consumers and a schema change together. Revisit separate repos when ownership, release cadence or access controls demand separate permissions. Consider submodules only for independently maintained source that must be pinned and cannot ship a package.

## Target dependencies and ownership

Arrows point to dependencies. Only the contracts directory is introduced now.

```mermaid
flowchart LR
  Web[apps/web] --> Schema[packages/contracts]
  Web --> Release[Published static snapshot]
  Publisher[services/data/publication] --> Schema
  Publisher --> ETL[services/data/etl]
  ETL --> Ingestion[services/data/ingestion]
  Ingestion --> Local[Approved files]
  Tools[tooling/postman] --> Schema
  Infra[infrastructure] --> Config[Deployment configuration]
  CI[GitHub Actions] --> Web
  CI --> Publisher
```

| Owner | Current → proposed | Interface and deployment |
|---|---|---|
| UI | src, index.html, Vite config → apps/web | Static dist on Pages. Consume contracts and published files only. No source fetches, ETL or infrastructure imports. |
| Data | scripts/prepare.py and publication commands → services/data | Independent offline process. Ingestion produces bytes and provenance, ETL produces normalized rows, publisher emits immutable releases. No React or provider SDK required. |
| Contracts | packages/contracts | Versioned schemas and fixtures reviewed jointly by producer and consumer owners. No implementation imports. |
| Tooling | scripts/smoke.py, .github/workflows, future tooling/postman | Integration checks, reproducible builds, sanitized examples and release jobs. Runtime code never imports tools. |
| Infrastructure | future infrastructure | Deploy reviewed artifacts using documented configuration. Maintainer approves access and cost. |

See [publication](0002-publication.md) for the release interface. The site still reads site/data directly until #32.

## Staged adoption and exit checks

1. Review both ADRs and the milestone proposal. No source moves, permission changes or cloud adoption before approval.
2. UI owners start with #22, then #23–26 for routes, selectors, report scoping and tests. Data owners inventory sources (#27, #4, #5) before adapters (#28), normalization (#29), storage evaluation (#30) and CLI (#31). Tooling handles scoped instructions (#35), API examples (#36), interfaces (#37), hosting gates (#38) and CI (#39). Use separate branches. Coordinate shared lockfile, workflow and schema edits with all affected owners.
3. After approval use git mv in focused PRs without formatting churn. Move scripts first, retaining root command aliases. Then move web source and adjust Vite root, public directory, imports, CI paths and artifact upload together. Leave archived inputs in place. Require a clean install, source checksums, production build and Pages subpath tests covering the map, hash links and PDFs after each step. Revert a failed move before the next one.
4. In #32 compare proposed releases with existing totals, links and source downloads. Demonstrate rollback before switching loaders. Fetch only selected partitions. Keep web and publisher deployment independent. Run both suites for shared changes and the full browser suite for Pages.
5. Measure artifact size, load time and refresh delays. Evaluate a read API only if partitioned files miss performance targets. Consider hosted processing if the manual process misses agreed refresh targets. Require budget, privacy review, operational ownership and a rollback plan before Terraform or a provider commitment.

## Proposed milestone mapping

Keep existing milestone history and closed issues intact. Only migrate open issues after maintainer approval.

| Workstream | Open issues |
|---|---|
| UI & Presentation | #22–26 and #32 with Data review |
| Backend & Data Processing | #4, #5, #27–31 |
| Repository Architecture & Developer Tooling | #33–40 |

After npm ci on Node 24, UI owners run npm run test:web and npm run build. Data owners run python3 scripts/prepare.py and npm run test:producer. Contract owners run npm run contracts and npm test. These commands share the root lockfile today. See [setup](../setup.md) for browser checks.
