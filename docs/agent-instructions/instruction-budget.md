# Instruction Budget — Smart Irrigation

Adapted from ai-coworkers `scripts/check-instruction-budget.mjs`
(same estimator, same caps, scopes adapted to this repo).

## Estimator (stated, not hidden)

Tokens ≈ ceil(chars / 4). Words are reported alongside so anyone
can re-derive with a different rule. The verdict uses chars / 4 only.

## Scopes (per-task loaded set — what one role agent reads for one task)

| Scope | Contents |
|-------|----------|
| A | Role card alone (`docs/agent-instructions/roles/*.md`) |
| B | A + `AGENTS.md` |
| C | B + `docs/agent-instructions/verification-gates.md` — **capped** |
| D | C + `docs/agent-instructions/orchestrator.md` — **capped** |
| E | Whole `docs/` tree — reference only, cap never applies |

## Caps

- **Scope C: 2500 tokens/role.** Decided 2026-11-26 in ai-coworkers
  (D6); adopted here unchanged.
- **Scope D: 5000 tokens/role.** Same decision (D6).

## Gate

Enforced by CI (`.github/workflows/ci.yml`, job `instruction-budget`)
on every push and every pull request to `main` — see `docs/ci.md`.
Run the same check locally before changing a role card, `AGENTS.md`,
the gates, or the orchestrator card:

```sh
node scripts/check-instruction-budget.mjs --cap 2500 --cap-d 5000
```

If it fails, slim the text in the same change. Never raise a cap
silently — raising a cap needs a Ben decision recorded here.

## Measured (2026-11-29, this repo)

Measured with `node scripts/check-instruction-budget.mjs`
(estimator tokens ≈ ceil(chars / 4)). PASS on both caps.

| role | A card | B +AGENTS.md | C +gates (cap 2500) | D +orchestrator (cap 5000) |
|------|--------|--------------|---------------------|----------------------------|
| ba-discovery | 508 | 1578 | 2330 | 3149 |
| architect | 553 | 1623 | 2375 | 3194 |
| reviewer | 630 | 1700 | 2452 | 3271 |
| qa | 630 | 1700 | 2452 | 3271 |
| coder | 628 | 1698 | 2450 | 3269 |

Largest scope C load: reviewer / qa at 2452 (48 tokens headroom).
Largest scope D load: reviewer / qa at 3271 (1729 under cap).
Whole `docs/` tree (29 files, reference only): ~23,146 tokens —
cap does NOT apply there.

## Why not a lower cap

ai-coworkers measured a 1500-token proposal and rejected it: even
scope B alone was 1774–1850 tokens there, so 1500 would fail every
role on day one. The same arithmetic holds here — do not re-propose
1500 without a new measurement.
