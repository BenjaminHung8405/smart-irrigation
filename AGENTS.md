# AGENTS.md — Smart Irrigation

Single entry point. Every agent reads this file first, then only the
files its role card names. The repo docs are the single source of truth;
chat memory is not a trusted source.

## Execution model — Muse only

Chain: Muse (orchestrator, VM) → Muse native subagents (workers) →
Mac over SSH (`~/workspace/mac-ssh.sh`, Tailscale 100.104.108.42) →
code/tests run on the Mac. No OpenCode CLI, OpenCode Zen, OpenRouter,
OmniRoute, or any other model router. The Jev free route is suspended.
See ai-coworkers ADR-0009 for why; this repo adopts that decision.

## Precedence (highest first)

1. This `AGENTS.md`
2. `docs/charter.md` (Step 0: sponsor MitelAI, Dec 2026 / Jan 2027 target)
3. `docs/spec-freeze.md` (Step 2, frozen v1 scope — Approval #1)
4. `docs/discovery/srs.md` (FR-01…FR-29, NFR-01…NFR-08)
5. `docs/architecture/c4.md`, `docs/decisions/ADR-0001…ADR-0008`
6. `docs/api-contract.md`, `docs/test-plans/*.md`, `docs/plan.md`
7. `docs/discovery/decision-memo.md`, `docs/discovery/glossary.md`

Lower never overrides higher. A conflict is an open question for the
orchestrator — never resolve it silently.

## Golden rules

1. **Read before coding.** Read the cited doc section first. A task
   brief names the section; if it does not, ask the orchestrator.
2. **Cite what you followed.** Every task's QA file names the doc
   section followed (e.g. "ADR-0007 §2"), with evidence.
3. **Evidence over assertion.** Split every claim: verified fact /
   inference / proposal. Never fabricate a number, a source, or a
   test result. No verification artefact = no pass.
4. **No scope creep.** Work inside the frozen spec. Anything outside
   it goes back to the BA/orchestrator as a scope-change proposal.
   Ben approves scope changes; agents do not.
5. **ADRs are append-only.** Never contradict a decided ADR. A change
   needs a new ADR with trade-offs, accepted before the code lands.
6. **Unknowns stay unknown.** Record them as open questions with a
   date. Never guess a valve type, a sensor value, or node behaviour.
   Node behaviour is proven by black-box test only — never inferred
   from gateway code (`docs/test-plans/rf-blackbox-test-plan.md`).
7. **Safety code is untouchable without review.** The hardwired pump
   chain (ADR-0007), the AGU frame rules (ADR-0002), and the OFF path
   need Reviewer approval. ACK `0x5A` proves receipt only, never
   actuation.
8. **Correction → rule.** A repeated mistake becomes a check (lint /
   test / constraint) or an API change that makes it unwritable — not
   another prose note. See `docs/agent-instructions/verification-gates.md`.

## Roles

| Role | Card | Owns |
|------|------|------|
| BA / Discovery | `docs/agent-instructions/roles/ba-discovery.md` | Decision memo, SRS, use cases, glossary |
| Architect | `docs/agent-instructions/roles/architect.md` | C4, ADRs, API contract, task split |
| Coder | `docs/agent-instructions/roles/coder.md` | PlatformIO C++ gateway, Flutter app |
| QA | `docs/agent-instructions/roles/qa.md` | Test plans, bench + field evidence |
| Reviewer | `docs/agent-instructions/roles/reviewer.md` | Independent check before merge |

The orchestrator dispatches one bounded brief per task; see
`docs/agent-instructions/orchestrator.md`. Gates are in
`docs/agent-instructions/verification-gates.md`.

## Instruction budget

Scope C (role card + this file + verification gates): max 2500 tokens.
Scope D (scope C + orchestrator card): max 5000 tokens. Estimator:
tokens ≈ ceil(chars / 4). Measure with
`node scripts/check-instruction-budget.mjs --cap 2500` before changing
a role card, this file, or the gates. If it fails, slim the text —
never raise a cap silently (raising a cap needs a Ben decision).

## Commits and merges

- English commit messages, short and specific. One task = one branch.
- Verify by read-back: after a push, confirm the remote state (log /
  file content) instead of trusting the push output.
- Done + independently verified by the orchestrator → merge to `main`.
  No user acceptance step per Ben's standing rule. The merger owns the
  next verification run (responsible-engineer rule).
- Never commit secrets, credentials, or `graphify-out/`.

## Language

Docs and code comments in English. Chat with Ben in Vietnamese.
