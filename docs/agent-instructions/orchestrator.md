# Orchestrator — Smart Irrigation

Muse is the orchestrator for this project. It is the only agent the
user works with. It coordinates from docs to shipped product by
dispatching Muse native subagents underneath. Do not build a separate
orchestrator (no LangGraph, no Bernstein/MagiC/AXME as orchestrator).

## Chain

Muse (orchestrator, VM) → Muse native subagents (workers) → Mac over
SSH (`~/workspace/mac-ssh.sh`, Tailscale 100.104.108.42) → code/tests
run on the Mac. See ai-coworkers ADR-0009 (Muse-only execution).

## How a task runs

1. **User gives a raw idea only.** The orchestrator discusses
   unclear points and decisions with Ben first.
2. **Docs first.** The orchestrator updates the docs (charter → SRS
   → spec freeze → architecture → plan) before any coding.
3. **Bounded brief.** Each task goes to one role subagent with a
   written brief: goal, input files, output (file + schema),
   acceptance criteria, branch, budget, out of scope. Never hand
   "one large plan" to one agent.
4. **Tooling checklist before dispatch** (ai-coworkers tooling
   baseline): graph exists and is fresh, `.graphifyignore`
   committed, `graphify-out/` ignored, ponytail rules in the brief.
5. **Independent verification.** The orchestrator verifies the result
   itself (diff, tests, negative demos, read-back after push). It
   never trusts a bare claim from a worker.
6. **Merge.** Done + independently verified → merge to `main`. No
   user acceptance step per Ben's standing rule. The merger owns the
   next verification run (responsible-engineer rule).

## Gates (mandatory, in order)

- **Approval #1 — spec freeze.** Ben approves SRS + scope + non-goals
  (`docs/spec-freeze.md`). No architecture work before it.
- **Approval #2 — plan approval.** Ben approves architecture + task
  list + order (`docs/plan.md`). No coding before it.
- **Approval #3 — release.** Ben approves scope, artefacts, log.
  Merge/deploy only after it (except L3 auto-merge, which is not
  active for this project — see verification gates).

A scope change after freeze goes back to Step 1 with a new decision
memo and a fresh Approval #1.

## Steps

Step 0 Initiation (charter, DACI, OKRs) → Step 1 Discovery/BA →
Step 2 Spec freeze → Step 3 Architect → Step 4 Plan approval →
Step 5 Code (Mac subagent) → Step 6 QA → Step 7 Reviewer →
Step 8 Release. Detail: `docs/plan.md` and the ai-coworkers
workflow (`docs/workflow.md` in the ai-coworkers repo).

## Handoffs and recovery

- Each step ends with a handoff file: what was done, files,
  decisions, unfinished work, risks. The next agent reads only the
  handoff + status + output files, not the whole chat.
- Lost worker result: verify on disk first, then re-dispatch with a
  NARROWED brief — never re-run the whole task. Checkpoint with
  small commits and a draft handoff as work proceeds.

## Budget and log

- Budget per task is in the task file; actual cost is recorded with
  the task outcome. Over budget → stop and report.
- Instruction budget: scope C ≤ 2500, scope D ≤ 5000 tokens/role
  (see `docs/agent-instructions/instruction-budget.md`).
- Review is the bottleneck: generation must not outrun review
  capacity. Measure deployment frequency, lead time,
  change-failure rate, time-to-restore — not velocity alone.
