# Verification Gates — Smart Irrigation

Every task passes all gates before merge. A gate is a check, not a
feeling. The orchestrator verifies independently; it never trusts a
bare claim from the worker.

## Gate 1 — Docs cited

The task QA file names the doc section followed (e.g. "ADR-0007 §2",
"SRS FR-12"). No citation = no pass. The cited section must exist
and must actually say what the task claims it says.

## Gate 2 — Frozen spec respected

The change is inside `docs/spec-freeze.md`. Anything outside it has
a scope-change decision memo and Ben's approval, or the task stops.

## Gate 3 — Instruction budget

`node scripts/check-instruction-budget.mjs --cap 2500` passes.
Scope C ≤ 2500 tokens/role, scope D ≤ 5000. A doc change that breaks
the budget must slim in the same change.

## Gate 4 — Tests green + artefact

- Unit/integration tests for the touched code pass where they run
  (PlatformIO on the Mac; Flutter on the Mac).
- QA attaches a verification artefact: test log, screenshot, or API
  response from running the real thing. Reading code is not proof.
- Bench safety tests PS-01…PS-10 and RF tests RF-01…RF-11 run on
  real hardware where the test plan says so — never claimed from
  gateway code alone.

## Gate 5 — Reviewer verdict

Independent Reviewer, no write permission on the branch. Verdict
approve / request changes / reject, with file:line findings. No
merge on a red check or without a QA artefact.

## Gate 6 — No open question as fact

Every open question in the task is either answered (with source and
date) or recorded as open in the QA file. An unanswered question
must never appear in code or docs as a fact.

## Trust ladder (adapted from ai-coworkers ADR-0005 / ADR-0010)

- **L1 — Read-only.** Read, analyse, propose. No writing, no
  state-changing commands.
- **L2 — Branch/PR only.** Write a branch, open a PR, run tests.
  No merge, no deploy, no direct edits to `main`.
- **L3 — Auto-merge, small maintenance only.** NOT active for this
  project yet. It activates per scope only after 40 merged L2 PRs
  in that scope, CI green first try, 100% artefacts, 0 revert/hotfix
  in 7 days, 0 escaped defect in 14 days, coverage ≥70% on touched
  files. Until then every merge needs orchestrator verification.
- **L3 pure-move carve-out.** A pure behaviour-preserving move
  qualifies for L3 regardless of line/file count, provided: verbatim
  move only; byte-identical characterization proof (`cmp`); verify
  green; the denylist still applies in full (lockfiles, deploy/cron,
  auth/secrets/env, migrations, public API/schema, new runtime
  dependency, exported-signature change); proof recorded in the QA
  file. A move combined with a logic change does not qualify.

## Correction → rule

A mistake that repeats a 2nd time must produce a check (lint rule,
architecture constraint, or test) or an API change that makes the
mistake unwritable. Record the mistake, the rule, and how it was
verified in the task QA file. A prose note alone is not enforcement.
