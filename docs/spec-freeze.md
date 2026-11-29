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

## 4. Approval #1

| Role | Name | Decision | Date |
|---|---|---|---|
| Final decider (sponsor) | Ben / MitelAI | _(leave blank — do not sign here)_ | |
| | | | |

_An agent must NOT fill in this table. Architecture work (Step 3) starts
only after Ben signs Approval #1._
