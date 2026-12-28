# Working conventions

Read README.md and docs/status.md before starting. Use a GitHub milestone and issue for each change. Work on a focused branch and link closing issues in the PR. Keep progress, blockers, decisions and next steps current in docs/status.md. Update CHANGELOG.md for user-facing changes and setup instructions when commands change. Record validation in the PR and leave merge decisions to the maintainer.

Run docs/setup.md checks. Use saved reports for development and testing. Never query Gateway from the app or CI. For approved refreshes, review public files for sensitive content, preserve originals under versioned paths, record provenance and checksums, and commit sources alongside derived data. Keep estimates, payments and transfers distinct.

For visual changes, attach a quick demo directly to GitHub or link the temporary PR artifact in the PR description showing the changed flow (short GIF, recording or captioned screenshots). For nonvisual changes, include prerequisites, working directory, local commands and expected results. Never commit demo media. Verify the demo or instructions before review.
