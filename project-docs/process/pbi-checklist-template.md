# PBI Checklist Template

Use this checklist for every PBI before marking it complete.

## Git Flow

- [ ] Branched from `develop` as `feature/pbi-XX-short-name`
- [ ] Commits made on feature branch only
- [ ] PR artifact created (`project-docs/prs/PBI-XX-local-pr.md`) or remote PR link recorded
- [ ] Feature branch merged into `develop`
- [ ] Feature branch deleted after merge

## Code Review

- [ ] Review completed
- [ ] Findings documented
- [ ] Fixes applied (if any)
- [ ] Review signoff recorded

## QA

- [ ] Acceptance criteria validated one-by-one
- [ ] Command-based checks completed
- [ ] Runtime checks completed
- [ ] QA signoff recorded
- [ ] User asked: "Do you want to run human/UAT testing before merge?"
- [ ] UAT request includes concise test cases/checklist
- [ ] If requested, user testing feedback captured
- [ ] User merge go-ahead captured
- [ ] Explicit user verdict received before proceeding ("all good"/approved)
- [ ] Immediately after UAT pass, logs updated before merge
- [ ] Refinement telemetry captured (feedback rounds, pivots, UI iterations, UAT cycle count)
- [ ] Quick post-UAT refinement summary shared in chat

## Client Communication

- [ ] Changes done shared
- [ ] Decisions taken shared
- [ ] Commands executed shared
- [ ] QA result shared

## Documentation

- [ ] `project-docs/prs/PBI-XX-local-pr.md` created/updated
- [ ] `project-docs/pbi-reports/PBI-XX.md` created/updated
- [ ] Post-UAT updates recorded in both PR artifact and PBI report
