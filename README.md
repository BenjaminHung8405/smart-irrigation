# Smart Irrigation

Generic smart irrigation control system, reusable across deployments.

## What it is

- **Gateway**: ESP32-S3 WROOM N16R8 firmware in C/C++ with PlatformIO.
  Local-first control: schedules and interlocks run on the gateway, so the
  system keeps watering correctly with the network down.
- **Field nodes**: ATmega8 nodes over HC-12 433 MHz RF, speaking the AGU
  legacy SCI protocol. **Nodes are OUT of scope**: preloaded legacy firmware,
  no source code available. The gateway implements the AGU protocol as a
  black box (see `docs/decisions/ADR-0002-agu-legacy-rf.md`).
- **Mobile app**: Flutter, local-first (LAN/BLE fallback) with cloud sync
  for telemetry, alerts, and remote schedule changes.
- **Cloud**: MQTT telemetry, push alerts, weather/optimisation config pushed
  down to the gateway as schedule/config only. The gateway is the authority;
  the cloud never drives the pump directly.

## First deployment

2 ha durian garden, Chau Phu — 4 HP pump, 20 valves, 10 lines, existing
manual system. See `docs/charter.md`.

## Repo layout

```text
README.md
docs/
  charter.md                  Step 0 charter (sponsor, scope, success criteria, risks)
  decisions/
    ADR-0001-platformio-cpp.md
    ADR-0002-agu-legacy-rf.md
  site-survey-checklist.md    Field survey form — fill in before ordering hardware
  agu-porting-notes.md        What to reuse from aeroponics-project, what NOT to port
```

## Documentation (single source of truth)

Agents working on this project must follow these docs; see `docs/plan.md`
§5 for the working rules (cite the section you follow, evidence over
assertion, no scope creep).

```text
docs/
  charter.md                  Step 0 charter
  discovery/
    decision-memo.md          Step 1: As-Is vs To-Be, business rules, assumptions
    srs.md                    Step 1: numbered functional + non-functional reqs
    use-cases.md              Step 1: farmer use cases UC-01..UC-07
    glossary.md               Step 1: one definition per term
  spec-freeze.md              Step 2: frozen v1 scope (Approval #1 — Ben)
  architecture/
    c4.md                     Step 3: C4 Context + Container + Component
  decisions/
    ADR-0001-platformio-cpp.md
    ADR-0002-agu-legacy-rf.md
    ADR-0003-gateway-architecture.md
    ADR-0004-mqtt-contract.md
    ADR-0005-flutter-local-fallback.md
    ADR-0006-store-and-forward.md
    ADR-0007-hardwired-pump-safety.md
    ADR-0008-ota-rollback.md
  api-contract.md             Step 3: MQTT topics, local HTTP API, fault codes
  test-plans/
    rf-blackbox-test-plan.md  RF-01..RF-11 (node behaviour is proven, not assumed)
    pump-safety-bench-test-plan.md  PS-01..PS-10 (hardwired chain first)
  plan.md                     Step 4: phases, milestones, RACI, risks
  ci.md                       Hosted CI (GitHub Actions): jobs, pins, lint config
  site-survey-checklist.md    Field survey form — fill in before ordering hardware
  agu-porting-notes.md        What to reuse from aeroponics-project, what NOT to port
```

## Agent instructions

How agents work on this project (Muse orchestrator + ai-coworkers
model). Every agent reads `AGENTS.md` first.

```text
AGENTS.md                     Entry point: precedence, golden rules, budgets
docs/agent-instructions/
  orchestrator.md             How Muse orchestrates (gates, dispatch, merge)
  roles/                      ba-discovery, architect, coder, qa, reviewer
  verification-gates.md       Gates every task passes + trust ladder (L1–L3)
  instruction-budget.md       Scope C 2500 / scope D 5000 caps + measured numbers
scripts/
  check-instruction-budget.mjs  Measure the instruction budget
```

## Status

Step 0 initiation. Target: Dec 2026 or Jan 2027. Budget TBD.
See [docs/charter.md](docs/charter.md).
