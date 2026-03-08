# Engineering Workflow (Mandatory)

This document defines the required delivery workflow for this project.

## Non-Negotiable Rules

1. Every PBI must be implemented in a dedicated branch (`feature/pbi-XX-short-name`).
2. Every PBI must have a PR artifact before merge.
3. Code review is mandatory before merge.
4. QA signoff is mandatory before merge.
5. The client must be notified of:
   - Changes done
   - Decisions taken
   - Commands run
   - QA results
6. Every PBI must have a markdown report under `project-docs/pbi-reports/`.

## Branching Model

- Base branches: `main` (stable), `develop` (integration)
- Feature branch per PBI from `develop`:
  - Example: `feature/pbi-01-project-setup`
- Merge flow:
  - `feature/*` -> `develop` (after review + QA)
  - `develop` -> `main` (release checkpoint)

## Default PBI Lifecycle (Automatic)

This sequence is mandatory by default for every PBI:

1. Create/switch to feature branch from `develop`.
2. Implement the PBI.
3. Run developer verification (`lint`, `format:check`, `build`, plus relevant runtime checks).
4. Commit changes on feature branch with conventional commit message.
5. Create PR artifact (`project-docs/prs/PBI-XX-local-pr.md`) if remote PR is unavailable.
6. Perform code review and record findings/resolution.
7. Perform QA validation against acceptance criteria and record signoff.
8. Run human/UAT testing with client for every PBI before merge.
9. Provide concise UAT test cases/checklist when requesting UAT from client.
10. Wait for explicit client testing feedback and signoff.
11. Wait for explicit client verdict ("all good"/approval) before proceeding.
12. Immediately update both logs after UAT pass:
    - `project-docs/prs/PBI-XX-local-pr.md`
    - `project-docs/pbi-reports/PBI-XX.md`
13. Record post-UAT refinement telemetry in the logs:
    - count of post-implementation feedback rounds
    - count of major requirement pivots/refinements
    - count of UI polish iterations
    - UAT cycle count and final verdict
14. Share a quick concise post-UAT refinement summary with the client in chat.
15. Merge feature branch into `develop`.
16. Record merge status in `project-docs/pbi-reports/PBI-XX.md`.
17. Notify client with summary, decisions, commands, QA result.

No PBI is considered complete unless all required steps are done.

## PR Requirement (Local PR Artifact)

If remote PR tooling is not available, create a local PR markdown file:

- Path: `project-docs/prs/PBI-XX-local-pr.md`
- Must include:
  - Scope
  - Files changed
  - Risks
  - Review checklist
  - QA checklist
  - Merge decision

## QA Signoff Requirement

QA must validate acceptance criteria for the PBI and record:

- Pass/Fail per criterion
- Evidence (command outputs, behavioral checks)
- Open issues (if any)
- Final signoff status

## Reporting Format Per PBI

Create `project-docs/pbi-reports/PBI-XX.md` with:

1. Summary of implementation
2. Decisions and rationale (high-level)
3. Commands executed
4. Files changed
5. QA checklist and signoff
6. Review notes
7. Merge status
8. Post-UAT refinement telemetry (iterations and UAT verdict)

## Required Git Commands (Reference)

Typical command set per PBI:

1. `git checkout develop`
2. `git checkout -b feature/pbi-XX-short-name`
3. Implementation commits:
   - `git add ...`
   - `git commit -m "feat(pbi-XX): ..."`
4. Post-review/QA commits (if required)
5. Merge:
   - `git checkout develop`
   - `git merge --no-ff feature/pbi-XX-short-name`
   - `git branch -d feature/pbi-XX-short-name`

## Note on "Thinking Flow"

Detailed internal chain-of-thought is not recorded. Instead, each report includes a transparent decision log and rationale sufficient for engineering audit and handover.

## Responsive Layout Rule

- For moving/highlighted UI elements that must stay aligned across screen sizes (for example: bottom-nav active pills, animated selectors, tab indicators), use percentage or fraction-based sizing and positioning.
- Avoid hardcoded pixel offsets for cross-container alignment behavior.
- Use pixel values for local fixed-scale concerns only (icon sizes, border widths, radius, spacing tokens where movement math is not involved).

## Android / Gradle Build Debugging

- **Validate scaffolded versions.** When Capacitor (or any tool) generates an Android project, check that every dependency version in `variables.gradle` and `build.gradle` actually exists in Maven/Google repos before troubleshooting toolchain issues.
- **Diagnose with `--info` first.** On any Gradle build failure, run `./gradlew assembleDebug --info` immediately. Do not guess-and-retry with version swaps without reading the full resolution log.
- **Two-strike escalation.** If the same error persists after 2 fix attempts, change diagnostic strategy entirely (read `--info` output, search issue trackers for the exact error, or ask the user to provide full logs).
- **JDK requirement.** This project uses JDK 21 for Android builds. JDK 25 is incompatible with current Gradle/AGP toolchain.
