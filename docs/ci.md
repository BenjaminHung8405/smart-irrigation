# Hosted CI (GitHub Actions)

- **Status:** live since 2026-11-29 (branch `ci/github-actions`, PYR-2.2 of the
  ai-coworkers inverted-pyramid plan, Phase 2).
- **Workflow file:** `.github/workflows/ci.yml`
- **Runners:** GitHub-hosted `ubuntu-latest` (decision D1, 2026-11-26: no
  Mac-hosted runner, no self-hosted runner).
- **Cost:** private repo on a personal account; runs are short (docs-only
  checks, no build). Watch the monthly Actions minutes if the repo grows a
  build/test job.

## Jobs

| Job | What it runs | What fails it |
| --- | --- | --- |
| `instruction-budget` | `node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000` | Any role over scope C 2500 or scope D 5000 tokens |
| `markdown-lint` | `DavidAnson/markdownlint-cli2-action` over `**/*.md` | Any markdownlint error under `.markdownlint-cli2.jsonc` |
| `secret-scan` | `gitleaks/gitleaks-action` over the full checkout | Any secret found in any commit |

All three jobs must pass. CI fails means no merge, no review pass, no
release (ai-coworkers `docs/gates/ci.md` and this repo's
`docs/agent-instructions/verification-gates.md` Gate 5).

## Triggers

`push` on any branch plus `pull_request` to `main`. Push is deliberately
not restricted to `main`: every branch push runs CI so a branch is proven
green before it is merged (PYR-2.2 says "on every push + PR"). Pull
requests to `main` re-run the same checks, and branch protection requires
those PR checks (see the Branch protection section below).

## Pins (never `@latest`)

| Action | Pinned | Why this version |
| --- | --- | --- |
| `actions/checkout` | `v6` | Current major; also used in the team's other repos |
| `actions/setup-node` | `v6` | Current major; also used in the team's other repos |
| `DavidAnson/markdownlint-cli2-action` | `v22` | Current major, verified 2026-11-29 from public renovate/dependabot records; bundles markdownlint-cli2 v0.20.0 and markdownlint v0.40.0 |
| `gitleaks/gitleaks-action` | `v2` | Current major line; the exact latest patch release could not be resolved through the available read-only paths on 2026-11-29 (the GitHub MCP `get_latest_release` tool needs write-capable approval, and the web search for it failed upstream), so the major pin is used and the exact SHA can be resolved in a later bump task |

Node in CI is major `26` (the Mac uses Node v26.10.0). Bump a pin only
with a recorded reason; a bump is itself a CI change and must go green
first. Do not disable a check, lower a threshold, or add an exception
just to make CI pass — that needs a recorded decision (ai-coworkers
`docs/gates/ci.md`).

## Markdown lint config (`.markdownlint-cli2.jsonc`)

The config adapts the linter to the repo's existing style instead of
mass-editing docs. Two rules are off:

- **MD013 (line length) off.** Long lines are the existing style: prose
  paragraphs, tables, and URLs run past 80 characters everywhere. A cap
  would force rewrapping frozen docs for no content value.
- **MD060 (table column style) off.** Tables use spaced header/data rows
  with compact `|---|---|` separators — standard GitHub style, used in
  every doc including the frozen `docs/spec-freeze.md`. Reformatting them
  would touch the frozen spec for zero content value.

The config file must be named `.markdownlint-cli2.jsonc`: the plain
`.json` name is no longer a supported config name in markdownlint-cli2
v0.20.0 (the tool ignores it silently when auto-discovering, and errors
when passed explicitly with `--config`). This was found by the first
local run still flagging MD013/MD060 with the `.json` file in place.

Everything else runs at the markdownlint v0.40.0 defaults. The first
lint run (2026-11-29, markdownlint-cli2 v0.20.0 locally) found 268
errors: 140 MD060, 125 MD013, 2 MD049, 1 MD034. Only the three trivial
formatting violations were fixed, with no content change:

- `docs/plan.md`: MD049 emphasis style, 2 spots — asterisk emphasis
  changed to underscore to match the file's existing style.
- `docs/references/tinyml-edge-architecture.md`: MD034 bare URL, 1 spot —
  the Google Doc URL wrapped in angle brackets.

## Branch protection

**Set 2026-11-29** — ruleset `main-ci-gate`, Active,
<https://github.com/BenjaminHung8405/smart-irrigation/settings/rules/28336827>.
Target: branch `main` only. "Require status checks to pass" is on with
exactly the three checks: `instruction-budget`, `markdown-lint`,
`secret-scan`. "Require a pull request before merging" is OFF (this repo
merges directly; the checks gate pull-request merges). "Restrict
deletions" and "Block force pushes" are ON — they were defaults on the
form, not a separate decision. The bypass list is empty.

Consequence (verified 2026-11-29): the ruleset gates direct pushes too, not
only pull-request merges. A push to `main` is declined unless the pushed
SHA already has all three checks green — proven when a direct push of
commit `4ce7a7b` was rejected ("push declined due to repository rule
violations") and the same SHA pushed fine after going green on a branch
(run #7). So the workflow for every change is: push to a branch, wait for
CI green on that SHA, then push the same SHA to `main`. The bypass list is
empty, so the rule applies to everyone, including the owner/admin.
"CI fails means no merge" is now enforced by GitHub itself, and the
orchestrator still checks it by hand before merging (verification-gates.md
Gate 5). If the repo adopts a PR-only flow later, turn on "Require a pull
request" in this ruleset.

## What CI does not cover yet

No code exists in this repo, so there is no build, no language lint, no
type-check, no test run, and no coverage threshold yet (ai-coworkers
`docs/gates/ci.md` lists those as the minimum for a code repo). Add a
job for each when the code lands: PlatformIO build/test for the gateway
firmware, Flutter analyze/test for the app. Record the coverage
threshold in `docs/architecture/c4.md` (or the ADR that owns it) when
the Architect sets it.

## Verification runs

- First green run on branch `ci/github-actions`: CI #1, commit `86942cb`,
  **Success**, total wall time **12s** (instruction-budget 7s, markdown-lint
  8s, secret-scan 9s, "No leaks detected"), 2026-11-29 20:13 +07.
  <https://github.com/BenjaminHung8405/smart-irrigation/actions/runs/46266360103>
- Negative demo (seeded failing commit on a throwaway branch, CI red):
  CI #2, commit `16065cc` on branch `ci-negative-demo-2`, **Failure**, total
  wall time **12s**, 2026-11-29 20:24 +07. `instruction-budget` failed in 9s
  with `FAIL: scope C exceeds cap 2500 for: reviewer (~2606)`; markdown-lint
  and secret-scan passed. The first push of this commit never reached
  GitHub (collision with concurrent work — see the branch history), so the
  demo was re-pushed to `ci-negative-demo-2` and verified there.
  <https://github.com/BenjaminHung8405/smart-irrigation/actions/runs/46267293650>
- First green run on `main`: CI #6, merge commit `3e9f957`, **Success**,
  total wall time **10s** (instruction-budget 8s, markdown-lint 5s,
  secret-scan 7s), 2026-11-29 20:28 +07.
  <https://github.com/BenjaminHung8405/smart-irrigation/actions/runs/46267637022>
- Green run on a branch before the ruleset push: CI #7, commit `4ce7a7b`,
  **Success**, total wall time **9s** (instruction-budget 7s, markdown-lint
  4s, secret-scan 6s), 2026-11-29 20:33 +07. This is the run that unlocked
  the same SHA's push to `main` under the ruleset.
  <https://github.com/BenjaminHung8405/smart-irrigation/actions/runs/46268120757>
- Green run on a branch for the correction commit: CI #9, commit `3c99b39`,
  **Success**, total wall time **8s** (instruction-budget 5s, markdown-lint
  4s, secret-scan 5s), 2026-11-29 20:35 +07. This run unlocked the same
  SHA's push to `main` under the ruleset.
  <https://github.com/BenjaminHung8405/smart-irrigation/actions/runs/46268277668>
- Median CI wall time (criterion 2.5, ai-coworkers inverted-pyramid plan):
  **10s** across the first 5 verified runs (#1 12s, #2 12s, #6 10s, #7 9s,
  #9 8s, 2026-11-29). Runs #3–#5 and #8 were intermediate branch/main
  pushes; their durations were not recorded.
- Known non-error warnings: both runs show 2 Node.js 20 deprecation
  warnings (markdown-lint and secret-scan actions). Not failures; revisit
  when the pinned actions move to a newer Node runtime.

## Run it locally

```sh
# Instruction budget (same command CI runs)
node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000

# Markdown lint, same version the action bundles (v0.20.0)
npx --yes markdownlint-cli2@0.20.0 "**/*.md"
```

Local runs use the same `.markdownlint-cli2.jsonc` config as CI.
