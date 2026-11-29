# Plan — Smart Irrigation (Step 4)

- **Status:** Draft 2026-11-29
- **Target:** Dec 2026 or Jan 2027. Budget: TBD (not a plan input).
- **Authority:** `docs/spec-freeze.md` (Step 2, awaiting Approval #1),
  `docs/architecture/c4.md`, ADR-0001…ADR-0008.
- **Rule:** No phase starts before the previous phase's Definition of
  Done is met. No coding starts before Approval #1 (spec freeze) and
  Approval #2 (this plan).

## 1. Work breakdown

| Phase | Work | Exit (Definition of Done) |
|---|---|---|
| P0 | Step 0 initiation — charter, ADR-0001/0002 | Done 2026-11-29 (repo `main` @ `49290c9`) |
| P1 | Step 1 discovery — decision memo, SRS, use cases, glossary | This doc set committed; every FR numbered and testable; assumptions A1–A6 explicit |
| P2 | Step 2 spec freeze — `docs/spec-freeze.md` | **Approval #1 signed by Ben** |
| P3 | Step 3 architecture — C4, ADR-0003…0008, API contract | ADRs accepted; API contract frozen; test plans written |
| P4 | Gateway firmware — PlatformIO C++: scheduler, FSM + interlock, AGU RF host, MQTT, local API, store-and-forward, OTA | Bench-test plan PS-01…PS-10 all PASS with evidence; RF black-box plan RF-01…RF-11 all PASS with evidence |
| P5 | Flutter app — Dual-Path (cloud + local), offline state, alerts | UC-01…UC-07 walkthroughs pass on the real phone, WAN up and WAN down |
| P6 | Backend / cloud — MQTT broker, telemetry store, alerts, schedule sync | Reconnect re-push + `version_id` ordering verified; back-fill verified |
| P7 | Field test — first deployment (2 ha durian garden, Chau Phu): RF range, full rounds, fault injection, manual override | All 5 charter success criteria demonstrated on site with a dated record |
| P8 | Handover — ops runbook, farmer manual, fault-reset procedure | Farmer can run a round and reset a fault unaided |

## 2. Milestones (toward Dec 2026 / Jan 2027)

| Milestone | Content |
|---|---|
| M1 | Approval #1 (spec freeze) + Approval #2 (this plan) |
| M2 | Bench safety proven (PS-01…PS-10 PASS) |
| M3 | RF black-box proven (RF-01…RF-11 PASS) |
| M4 | End-to-end round on the bench (gateway + nodes + app, WAN up and down) |
| M5 | Field pilot: full rounds on site, fault injection, handover |

_Dates are set at Approval #2 against the Dec 2026 / Jan 2027 target.
No date in this file is a commitment until then._

## 3. RACI

| Role | Responsibility |
|---|---|
| Ben | Final decider (Approvals #1, #2); architecture decisions |
| MitelAI (sponsor) | Requirements, site access, hardware, field test |
| Muse (orchestrator) | Spec, dispatch, independent verification before merge |
| BA / Discovery | Decision memo, SRS, use cases, glossary |
| Architect | C4, ADRs, API contract |
| Coder (gateway) | PlatformIO C++ firmware |
| Coder (app) | Flutter app |
| Coder (cloud) | Backend / MQTT |
| QA | Test plans, bench + field evidence, acceptance |
| Reviewer | Cross-check every change against these docs |

## 4. Risk register

| # | Risk | Mitigation | Owner |
|---|---|---|---|
| 1 | `0x08` GET_PUMP_STATE unverified on the real node — no trusted valve feedback | RF-01/RF-02 black-box test before any claim; pressure/flow evidence as second source | QA — TBD |
| 2 | RF range fails through wet canopy at 100–150 m with pump running | RF-05 field test early (M3); if it fails, second gateway/repeater is a scope change, not a silent addition | QA — TBD |
| 3 | Hardwired safety chain missing or untested | PS-01 first, before any field run; no field run without a PASS record | Architect — TBD |
| 4 | Aeroponics technical debt ported blindly (mist timings, 15-node cap, RAM-only queues, group-mapping mismatch, v2 frame to nodes) | `docs/agu-porting-notes.md` is a review checklist; every port cites the note it follows | Reviewer — TBD |
| 5 | Stale/duplicate/out-of-order commands under partition (RTC drift) | `version_id` ordering (FR-16); RF-06/RF-07 tests | Architect — TBD |
| 6 | Deadline Dec 2026 / Jan 2027 with budget unknown | Phase gates (P2, P3) force scope decisions early; no scope creep without re-approval | MitelAI |
| 7 | Node type changes (not AGU legacy) | Ben reports it; ADR-0002 re-opened before any code change | Ben |

## 5. Agent working rules (mandatory)

1. **Cite the doc section you follow.** Every task's QA file must name
   the charter / SRS / ADR / API-contract section it implements, and the
   test-plan row that proves it. A task with no cited section is not
   done.
2. **Never contradict an ADR.** If a task cannot be done within the
   ADRs, stop and raise it — do not silently work around it.
3. **Evidence over assertion.** "Tested" means a dated log/capture/
   photo in the QA file. "Compiles" is not "works". "ACK received" is
   not "valve open".
4. **No scope creep.** Anything in the spec-freeze OUT list needs Ben's
   written re-approval before any work starts on it.
5. **Debt rule.** Any reuse from aeroponics-project must cite the
   matching line of `docs/agu-porting-notes.md` (reuse or do-NOT-port).

## References

- **Handbook: "CẨM NANG SENIOR ENGINEER — NGHIÊN CỨU 29/11/2026 —
  PMI · ANTHROPIC · GOOGLE · MICROSOFT · DORA · THOUGHTWORKS"**
  (research report: _Starting a Software Project from Scratch — Trends
  & Best Practices 2025–2026_, research date 29 Nov 2026, 263 lines;
  orchestrator workspace:
  `research_notes/starting-software-project-trends-2026-20261129-1133/report.md`;
  web version: artifact slug `bat-dau-du-an-phan-mem`).
  Rules this plan visibly follows from it: **implementation is no
  longer the bottleneck — spec + review are** (so the plan spends its
  phases on shaping, freeze, and verification, not on code volume);
  **Step 0 Initiation**; **modular-monolith + C4 + ADR + API-first
  defaults** (gateway firmware: one codebase/deployment, modules per
  bounded context; C4 in `docs/architecture/c4.md`; decisions as ADRs;
  contract-first in `docs/api-contract.md`);
  **Explore→Plan→Code→Commit** (phases P1 discovery → P2 freeze → P3
  architecture → P4+ build, in that order, with a fresh review at each
  gate); **spec-freeze approval gates** (three mandatory human
  approvals #1, #2, #3; §1 phases do not start before the previous
  Definition of Done).
- **ai-coworkers `docs/decisions/ADR-0012-project-initiation-ai-assisted-defaults.md`**
  (Mac: `/Users/benjaminhung8405/Code/ai-coworkers/docs/decisions/ADR-0012-project-initiation-ai-assisted-defaults.md`).
  The handbook's rules as adopted defaults, applied in this plan:
  spec-freeze approval gates; Anthropic Explore→Plan→Code→Commit;
  modular-monolith default (extract a service only on measured
  pressure, via Strangler Fig); **responsible-engineer rule** (SpaceX
  lesson) — whoever merges owns the next verification run (§5 rule 1:
  every task's QA file cites the doc section and the proving test);
  **DORA + adoption metrics** — tracked from M4 (bench end-to-end) and
  M5 (field pilot): deployment frequency, lead time, change-failure
  rate, time-to-restore, and adoption (the round actually used by the
  farmer for its intended purpose).
- **ai-coworkers `docs/references/project-initiation-2026.md`** (Mac:
  `/Users/benjaminhung8405/Code/ai-coworkers/docs/references/project-initiation-2026.md`).
  The reference doc derived from the handbook — evidence base for the
  rules above (DORA 2025, Anthropic Claude Code Best Practices, GitHub
  Blog 6 Nov 2026, PMBOK 8th ed., SpaceX responsible-engineer case,
  11 May 2021 interview).
- **MitelAI irrigation proposal (1 scanned page, PDF).** Source of the
  charter targets this plan schedules toward (~20% pump-time saving,
  payback < 3 years, Dec 2026 / Jan 2027). (Exact filename held in the
  orchestrator workspace; not repeated here — this repo carries no
  deployment proper names.)
