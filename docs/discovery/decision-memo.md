# Decision Memo — Smart Irrigation (Step 1 Discovery)

- **Status:** Draft 2026-11-29
- **Sponsor / final decider:** MitelAI
- **Target:** Dec 2026 or Jan 2027. Budget: TBD (not a doc input).
- **Authority:** `docs/charter.md` (Step 0). This memo records the discovery
  reasoning behind it; it does not override the charter or any ADR.

## 1. As-Is (manual system, first deployment)

Source: MitelAI proposal (2 ha durian garden, Chau Phu).

| Fact | Value |
|---|---|
| Garden | 2 ha durian, existing manual irrigation |
| Pump | 4 HP, direct-started, no protection against water loss, pipe blockage, or a closed valve |
| Valves | 20 branch valves, all opened/closed by hand |
| Lines | 10 lines (Dãy 1–10, Val1–Val20); one person must stay on duty each round to switch valves |
| Watering time | ~7 min/line, by feel |
| Water delivered | ~50% of tree need on hot sunny days (estimate) |
| Uniformity | Water between lines already off by 15–30% (slow 1–2 min valve switching) |
| Human error | Lines forgotten or missed when busy |
| Weather response | None — no rain / cool-weather detection; electricity and water wasted |

## 2. To-Be (after this project)

- The controller opens the 20 valves sequentially per line, with correct
  per-line time and minutes set.
- Water is dosed per tree need (~150–190 L/tree/round in the dry season),
  the same amount per line.
- Watering is auto-cancelled or reduced on rain; less when cool, more
  when hot. Estimated ~20% pump-time saving.
- The pump soft-starts, runs only while a valve is open, auto-stops on
  abnormal pressure or a stuck valve, and reports the fault to the
  control house.
- Schedule monitoring and adjustment work remotely (phone); the system is
  ready to connect a fertiliser system later.
- Existing pump, pipes, and valves are reused. Payback target: under
  3 years from labour + electricity saved.
- Seasonal schedules: rainy season water little / stop on rain; dry
  season water much; fruiting stage water evenly; flowering treatment
  restricts water.

## 3. Business rules (from the proposal)

1. One watering round covers all 10 lines in sequence; no two lines water
   at the same time (one shared 4 HP pump).
2. The pump must never run with all valves closed.
3. On rain, the round is cancelled or reduced; on cool weather less water;
   on hot weather more water.
4. A stuck valve is retried (bounded), then skipped and reported; the
   round continues with the next line.
5. On water loss, the pump stops safely and an alert is sent.
6. The farmer can still control the system at the garden with the network
   down (local-first).

## 4. Decisions already made (with dates)

| Date | Decision | Record |
|---|---|---|
| 2026-11-29 | Gateway firmware in C/C++ with PlatformIO; Node-RED auxiliary only, never in the pump-safety loop | ADR-0001 |
| 2026-11-29 | ATmega8 nodes OUT of scope; gateway speaks AGU legacy SCI over HC-12 433 MHz as a black box | ADR-0002 |
| 2026-11-29 | RF backbone: HC-12 433 MHz retained; LoRa / RS485 rejected | ADR-0002, charter |
| 2026-11-29 | Control algorithm runs on the gateway (local-first, works offline) | Charter |
| 2026-11-29 | Flutter mobile app, local-first + cloud sync | Charter |
| 2026-11-29 | Valve / pump / sensor / budget details deliberately skipped (see §5) | This memo |

## 5. Explicit assumptions (not facts)

Ben decided 2026-11-29 that valve, pump, sensor, and budget information is
not required for the documentation. The following are ASSUMPTIONS that the
design must survive; if the site survey later contradicts one, the affected
ADR/SRS requirement must be re-opened, not silently patched.

- **A1.** Existing valves are driven by ATmega8 node relay outputs.
- **A2.** The 4 HP pump exists and is reusable; its starter type is
  unknown, so the hardwired safety chain (ADR-0007) must be designed to
  work with direct start, soft-starter, or VFD.
- **A3.** Rain / pressure / soil-moisture sensors are OPTIONAL for v1.
  Sensor inputs are reserved in the design, but no v1 requirement depends
  on a sensor being present. Rain response in v1 is by schedule + manual
  cancel unless a rain input is confirmed present.
- **A4.** Budget is not an input to any technical document.

## 6. Open items (owned by Step 1–4 work, not blockers)

- Confirm the node addressing scheme for 20 valves / 10 lines (the
  aeroponics 15-node cap does not fit — see `docs/agu-porting-notes.md`).
- Black-box verification of opcode `0x08` GET_PUMP_STATE on the real
  node (see `docs/test-plans/rf-blackbox-test-plan.md`).
- Field RF range test through canopy with the pump running.
- Spec freeze approval #1 (Ben) — see `docs/spec-freeze.md`.

## References

- **Handbook: "CẨM NANG SENIOR ENGINEER — NGHIÊN CỨU 29/11/2026 —
  PMI · ANTHROPIC · GOOGLE · MICROSOFT · DORA · THOUGHTWORKS"**
  (research report: *Starting a Software Project from Scratch — Trends
  & Best Practices 2025–2026*, research date 29 Nov 2026, 263 lines;
  orchestrator workspace:
  `research_notes/starting-software-project-trends-2026-20261129-1133/report.md`;
  web version: artifact slug `bat-dau-du-an-phan-mem`).
  Rules this doc set visibly follows from it: **implementation is no
  longer the bottleneck — spec + review are** (so this memo does the
  upstream work first: As-Is vs To-Be, business rules, named sponsor
  with one decider per decision, outcome targets, top-5 risks, before
  any design); **Step 0 Initiation** (outcome-first charter, DACI);
  **modular-monolith + C4 + ADR + API-first defaults** (see
  `docs/architecture/c4.md`, `docs/decisions/`, `docs/api-contract.md`);
  **Explore→Plan→Code→Commit** (discovery → freeze → architecture →
  build, in that order); **spec-freeze approval gates** (this memo feeds
  Approval #1 via `docs/spec-freeze.md`).
- **ai-coworkers `docs/references/project-initiation-2026.md`** — the
  reference doc derived from the handbook (Mac:
  `/Users/benjaminhung8405/Code/ai-coworkers/docs/references/project-initiation-2026.md`).
  Role sequence followed: Sponsor → BA → Architect.
- **ai-coworkers `docs/decisions/ADR-0012-project-initiation-ai-assisted-defaults.md`**
  (Mac: `/Users/benjaminhung8405/Code/ai-coworkers/docs/decisions/ADR-0012-project-initiation-ai-assisted-defaults.md`).
  The handbook's rules as adopted defaults: Step 0 Initiation,
  outcome-first charter, three mandatory human approvals (#1 spec
  freeze, #2 plan, #3 release).
- **MitelAI irrigation proposal (1 scanned page, PDF).** Source of every
  As-Is number in §1 and every To-Be target in §2. (Exact filename held
  in the orchestrator workspace; not repeated here — this repo carries
  no deployment proper names.)
