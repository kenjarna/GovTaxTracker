# Working conventions

Read README.md and docs/status.md before starting. Use a GitHub milestone and issue for each change. Work on a focused branch and link closing issues in the PR. Keep plans and blockers on GitHub. Record shipped behavior in docs/status.md. Update CHANGELOG.md for user-facing changes and setup instructions when commands change. Record validation in the PR and leave merge decisions to the maintainer.

Run docs/setup.md checks. Use saved reports for development and testing. Never query Gateway from the app or CI. For approved refreshes, review public files for sensitive content, preserve originals under versioned paths, record provenance and checksums, and commit sources alongside derived data. Keep estimates, payments and transfers distinct.

For visual changes, attach a quick demo directly to GitHub or link the temporary PR artifact in the PR description showing the changed flow (short GIF, recording or captioned screenshots). For nonvisual changes, include prerequisites, working directory, local commands and expected results. Never commit demo media. Verify the demo or instructions before review.

## Discovery and isolation

Run `npm run discover -- indianapolis --depth 2` or supply a tracked path. Read applicable nested AGENTS.md before edits. Confirm findings in source. These instructions are advisory. CI tests behavior and does not enforce ownership.

Use one branch per issue. For concurrent work use separate checkouts with `git worktree add -b BRANCH ../TASK origin/main` and npm ci in each. Keep changes within the assigned component. Coordinate shared files, lockfile changes and contract versions on the issue first. Require producer and UI review for schema changes and test both sides together.

Keep plans, demos, generated graphs and temporary notes outside Git or under .scratch/. Inspect staged paths before committing. Never include secrets, make live data calls, apply infrastructure changes or perform destructive migrations. For infrastructure work outside workflows, agree on paths and validation with the maintainer first.
