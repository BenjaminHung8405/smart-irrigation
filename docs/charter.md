# Charter — Smart Irrigation (Step 0)

| Field | Value |
|---|---|
| Sponsor / final decider | MitelAI |
| Target deadline | Dec 2026 or Jan 2027 |
| Budget | TBD (cannot be estimated before the site survey) |
| Status | Draft — Step 0 initiation |

## Vision

Automate sequential watering for a 2 ha durian garden that today runs on a
manual system: a 4 HP pump and 20 branch valves, all opened/closed by hand,
one person on duty every watering round, ~7 min/line by feel.

After this project, the controller opens the 20 valves line by line with
correct per-line timing, water is dosed per tree need (~150–190 L/tree/round
in the dry season, same amount per line), watering is cancelled or reduced
on rain, reduced when cool and increased when hot, the pump soft-starts and
runs only while a valve is open, stops automatically on abnormal pressure
or a stuck valve, and reports faults to the control house. Schedule
monitoring and adjustment work remotely, with a path to connect a
fertiliser system later. Existing pump, pipes, and valves are reused.
Payback target: under 3 years from labour + electricity saved.

## In scope

- ESP32-S3 WROOM N16R8 gateway firmware in PlatformIO C++ (local-first
  control, schedules in non-volatile storage, RTC).
- Flutter mobile app: local-first control + cloud sync.
- Backend / MQTT telemetry, push alerts (stuck valve, water loss, pressure
  fault).
- Site survey of the first deployment (see
  `docs/site-survey-checklist.md`).
- Hardwired pump safety chain (pressure / dry-run switch in series with
  contactor/VFD enable — works with firmware dead).

## Out of scope

- ATmega8 node firmware (preloaded legacy, no source; gateway speaks the
  AGU legacy protocol as a black box).
- Valve / pump / sensor hardware supply, until the survey establishes what
  exists and what must be bought.
- Fertiliser system — connection-ready only, not built in this phase.

## Measurable success criteria

1. All 10 lines water automatically with no person on manual valve duty.
2. ~20% pump-time saving vs the manual baseline.
3. Zero pump runs with all valves closed.
4. A stuck valve is detected, the pump is stopped/protected, and the fault
   alert reaches the phone.
5. Watering continues correctly with WAN down (gateway-local control).

## Top risks

| # | Risk | Owner |
|---|---|---|
| 1 | Valve type unknown (voltage, NO/NC, wiring) — blocks actuator design | TBD |
| 2 | Pump starter unknown (direct / soft-starter / VFD) — blocks safety chain design | TBD |
| 3 | Rain / pressure / soil-moisture sensors unknown (present vs to buy) | TBD |
| 4 | RF range untested through wet canopy at real 100–150 m with pump/VFD running | TBD |
| 5 | Dec 2026 / Jan 2027 deadline is tight with budget still unknown | MitelAI |

## Decided

- **RF backbone: HC-12 433 MHz retained** (decided 2026-11-29 by Ben).
  LoRa and RS485 Modbus RTU were considered and NOT chosen — both would
  require replacing node RF hardware (LoRa) or trenching cable (RS485),
  while HC-12 reuses the existing AGU nodes. A field range test through
  canopy with the pump running is still required before trusting coverage.

## Open questions

- Valve make/model, voltage, normally-open vs normally-closed?
- Pump: direct start, soft-starter, or VFD (make/model)?
- Rain / pressure / soil-moisture sensors: already present or to buy?
- Budget?
