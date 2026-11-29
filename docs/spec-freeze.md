# Spec Freeze — Smart Irrigation (Step 2)

- **Status:** Draft 2026-11-29 — AWAITING Approval #1 (Ben).
- **Derived from:** `docs/discovery/srs.md` (all FR/NFR), `docs/charter.md`,
  ADR-0001, ADR-0002.
- **Rule:** After Approval #1, changing anything in the IN list requires a
  written change note and re-approval. Nothing in the OUT list may be
  built in v1 on an agent's initiative.

## 1. IN for v1

1. Gateway firmware (ESP32-S3 N16R8, PlatformIO C++): sequential watering
   of 10 lines / 20 valves, per-line durations (minutes–hours), seasonal
   schedules, NVS schedule bundle, DS1307 RTC.
2. AGU legacy RF over HC-12 433 MHz: `0x06`/`0x07` commands, `0x08`
   state poll (after black-box verification), `0x0E` telemetry path,
   OFF-critical dispatch queue, lease/ACK/retry, `version_id` ordering.
3. Pump–valve interlock + hardwired safety chain (ADR-0007): pump only
   with a valve open, ramp-down before valve close, bounded stuck-valve
   retry (1 retry, pump stopped first, then skip + latch + alert).
4. Fault handling: persisted fault codes, fault latch + authenticated
   reset, STALE safe-OFF (no latch).
5. Flutter app: start/stop/pause/skip, schedules, status; Dual-Path
   cloud + local fallback (mDNS/local IP) — ADR-0005.
6. Backend/cloud: MQTT telemetry + push alerts, schedule/config sync
   down to the gateway, store-and-forward on the gateway — ADR-0004,
   ADR-0006.
7. OTA with rollback, watchdogs, physical manual override, local-API
   auth — ADR-0008.
8. Test evidence before claiming done: RF black-box plan + pump-safety
   bench plan (`docs/test-plans/`), each with a pass/fail record.

## 2. Explicitly OUT / deferred to v2

- Fertiliser system (connection-ready only).
- LoRa / RS485 backbone.
- BLE local fallback.
- Soil-moisture closed-loop watering (sensors are optional inputs in v1).
- Rain / pressure / soil-moisture sensors as required hardware (optional
  inputs in v1 — Assumption A3).
- Any control logic in Node-RED or in the cloud.
- A second gateway / repeater (only if the RF range test fails, as a
  scope change — Assumption A5).

## 3. Assumptions carried into v1

A1–A6 from `docs/discovery/srs.md` §4 (valve relay drive, 4 HP pump
reusable with unknown starter, sensors optional, budget not a doc input,
one gateway pending the range test, AGU legacy node type).

## 4. Traceability (SRS → spec)

Every FR/NFR in docs/discovery/srs.md is covered by exactly at least one IN item below. If a requirement cannot be found in this table, the spec is incomplete — stop and raise it instead of building.

| IN item | Covers (SRS) |
|---|---|
| 1. Gateway firmware, schedules, NVS, RTC | FR-01, FR-02, FR-05, FR-06, FR-18, FR-19, FR-20, FR-26; NFR-04, NFR-05 |
| 2. AGU legacy RF over HC-12 | FR-13, FR-14, FR-15, FR-16, FR-17; NFR-03 |
| 3. Pump–valve interlock + hardwired safety | FR-07, FR-08, FR-09, FR-10, FR-11, FR-12; NFR-02 |
| 4. Fault handling | FR-09, FR-10; NFR-06, NFR-08 |
| 5. Flutter app | FR-03, FR-04, FR-21, FR-24, FR-25 |
| 6. Backend/cloud | FR-22, FR-23; NFR-01, NFR-08 |
| 7. OTA, watchdogs, manual override, local auth | FR-27, FR-28, FR-29; NFR-06, NFR-07 |
| 8. Test evidence | All FR/NFR via docs/test-plans/; NFR-03 |

## 5. Execution handoff

- Execution progress is tracked **per small plan** (one record per sprint/phase from docs/plan.md), NOT in this frozen spec and NOT as a single repo-level file.
- Each small plan's record follows the execution-progress format: Started (activation time + Execution Agent — Muse orchestrator + native subagents), Reference Plan (path + sprint file), Addition Plan (new requirements from the human developer), and Tracks with Task ID / description / Status / Note tables.
- This spec is frozen after Approval #1. Status checkboxes, progress notes, and new requirements MUST NOT be written into this file.
- A change to any IN item requires a written change note in docs/change-notes/ and re-approval. An Addition Plan item is never built on an agent's initiative.

## 6. Approval #1

| Role | Name | Decision | Date |
|---|---|---|---|
| Final decider (sponsor) | Ben / MitelAI | _(leave blank — do not sign here)_ | |
| | | | |

_An agent must NOT fill in this table. Architecture work (Step 3) starts
only after Ben signs Approval #1._
