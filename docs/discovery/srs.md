# SRS — Smart Irrigation (Step 1)

- **Status:** Draft 2026-11-29
- **Authority:** `docs/charter.md`, `docs/discovery/decision-memo.md`,
  ADR-0001, ADR-0002. If this SRS conflicts with an ADR, the ADR wins and
  the SRS must be corrected.
- **Terms:** see `docs/discovery/glossary.md`.
- **Conventions:** requirements are numbered and testable. "SHALL" is
  mandatory for v1; "SHOULD" is a target. Every FR cites its test in
  `docs/test-plans/`.

## 1. Functional requirements

### 1.1 Watering rounds

- **FR-01** The gateway SHALL water all 10 lines in one round, exactly one
  line at a time, in configured order. No two lines SHALL water
  simultaneously.
- **FR-02** The gateway SHALL run each line for its configured duration
  (minutes–hours per line, configurable per line). Durations are stored in
  non-volatile storage and survive power loss.
- **FR-03** The farmer SHALL be able to start, stop, pause, and resume a
  round from the mobile app, locally (at the garden, WAN down) and
  remotely (WAN up).
- **FR-04** The farmer SHALL be able to skip a line during a round; the
  round continues with the next line and the skip is logged.
- **FR-05** The gateway SHALL execute scheduled rounds autonomously with
  no network and no app connected (local-first). A missed schedule due to
  power loss SHALL be logged, not silently skipped.
- **FR-06** Seasonal schedules SHALL be supported: rainy season (little
  water / stop on rain), dry season (more water), fruiting (even
  watering), flowering treatment (restricted water).

### 1.2 Pump control and safety

- **FR-07** The pump SHALL run only while at least one valve is open.
  The gateway SHALL stop the pump before closing the last open valve.
- **FR-08** The pump SHALL soft-start (ramp) where the starter supports
  it; the gateway SHALL ramp the pump down before closing a valve
  (water-hammer control).
- **FR-09** On abnormal pressure, water loss, or a stuck valve, the
  gateway SHALL stop the pump safely, latch the fault, block further ON
  commands for the affected line until an authenticated reset, and report
  the fault. See ADR-0007.
- **FR-10** A stuck valve SHALL be retried at most once, with the pump
  stopped first and within a bounded time budget; after the retry fails
  the line is skipped, the fault is latched and reported, and the round
  continues. (Unbounded retry is forbidden.)
- **FR-11** The hardwired safety chain (pressure / dry-run / flow switch
  in series with the contactor/VFD enable) SHALL stop the pump even with
  gateway firmware dead. See ADR-0007.
- **FR-12** All valves SHALL be normally-closed (fail-safe: loss of power
  or signal leaves the valve closed).

### 1.3 Node communication (AGU legacy, HC-12)

- **FR-13** The gateway SHALL command nodes only with the AGU legacy SCI
  frame (`[Length][Opcode][Params][CRC16-Modbus]`), opcodes `0x06`
  PUMP_ON / `0x07` PUMP_OFF (verified) and `0x08` GET_PUMP_STATE (only
  after black-box verification — see
  `docs/test-plans/rf-blackbox-test-plan.md`). The modern v2 frame SHALL
  NEVER be sent to a node. See ADR-0002.
- **FR-14** The gateway SHALL treat ACK `0x5A` as receipt only — never as
  proof of actuation, flow, or valve state.
- **FR-15** The gateway SHALL poll node state with `0x08` GET_PUMP_STATE
  (reply 1 byte: 0 = OFF, 1 = ON) as its liveness + state signal, and
  SHALL mark a node STALE when it stops replying; STALE SHALL safe-OFF
  and block ON for that node without latching a permanent FAULT.
- **FR-16** Every command SHALL carry a monotonically increasing
  `version_id`; the gateway SHALL accept only the newest `version_id`
  for a given node (split-brain protection). UTC timestamps are
  informational only — the RTC drifts offline.
- **FR-17** Addressing SHALL cover 20 valves / 10 lines. The aeroponics
  15-node cap (`RF_MAX_NODE_ID = 0x0F`) SHALL NOT be copied.

### 1.4 Sensing and weather response

- **FR-18** The gateway SHALL cancel or reduce a round on rain when a
  rain input is present; with no rain input present, rain response is by
  schedule + manual cancel only (Assumption A3).
- **FR-19** The gateway SHALL water less when cool and more when hot,
  per configured seasonal factors, when a temperature input is present;
  otherwise per schedule only.
- **FR-20** Sensor inputs (rain, pressure, soil moisture, temperature)
  SHALL be reserved in the gateway design (named inputs, configurable
  thresholds) even when no sensor is fitted in v1.

### 1.5 Monitoring, alerts, and data

- **FR-21** The gateway SHALL report, per line: state (ON/OFF/STALE/
  FAULT), last round, water delivered, and fault codes. Fault codes SHALL
  be persisted across reboots.
- **FR-22** The system SHALL send phone alerts for: stuck valve (after
  bounded retry + skip), water loss (pump stopped safely), and pressure
  fault. Each alert SHALL name the line/valve and the action taken.
- **FR-23** Telemetry SHALL be stored persistently on the gateway
  (LittleFS/SD, bounded queue with a drop policy) and forwarded when the
  network returns. RAM-only queues are NOT acceptable. See ADR-0006.
- **FR-24** The mobile app SHALL show a clear offline state when the
  gateway is unreachable, and SHALL NOT present stale data as current.
- **FR-25** The mobile app SHALL work at the garden with WAN down via the
  local path (mDNS / local IP). See ADR-0005.

### 1.6 Configuration, update, and override

- **FR-26** Schedules and configuration SHALL live in NVS (schedule
  bundle with magic + schema + CRC + generation counter, `sch_v2`-style);
  telemetry/logs SHALL live on LittleFS/SD, not NVS.
- **FR-27** Gateway firmware SHALL update over-the-air with automatic
  rollback on failed boot; a failed update SHALL NOT brick the gateway.
  See ADR-0008.
- **FR-28** A physical manual override (buttons + local display/portal
  at the cabinet) SHALL allow start/stop of watering with the app and
  network both unavailable.
- **FR-29** The gateway local API SHALL require authentication; the
  cloud SHALL never drive the pump directly.

## 2. Non-functional requirements

- **NFR-01 (offline-first)** The gateway SHALL complete scheduled rounds
  correctly with WAN down, LAN down, and the app closed. Local control
  is the authority; cloud is sync/config only.
- **NFR-02 (safety)** The pump-safety loop (FR-07, FR-09, FR-11) SHALL
  NOT depend on the cloud, the app, Wi-Fi, or MQTT. Emergency cut is
  local and hardwired.
- **NFR-03 (RF)** The HC-12 link SHALL be verified at the real
  100–150 m through canopy with the pump/VFD running before coverage is
  claimed (test plan: `docs/test-plans/rf-blackbox-test-plan.md`).
- **NFR-04 (timing)** Line durations are minutes–hours. Aeroponics
  mist-scale constants (30 s spray, 300–600 s cooldown, 300,000 ms max
  ON) SHALL NOT be reused.
- **NFR-05 (scale)** 20 valves, 10 lines, 1 shared pump. One gateway.
- **NFR-06 (robustness)** Watchdogs on the gateway; power-loss /
  brownout mid-watering and mid-NVS-write SHALL leave the system in a
  safe state (pump off, schedule intact or rolled back to the last good
  generation).
- **NFR-07 (surge)** Surge / lightning protection on the RF, RS485 (if
  ever used), and mains interfaces. See ADR-0007.
- **NFR-08 (audit)** Every command, retry, skip, fault, and reset SHALL
  be logged with `version_id` and node id, and the log SHALL survive
  reboot.

## 3. Constraints

- **C-01** Gateway: ESP32-S3 WROOM N16R8, PlatformIO C++ (ADR-0001).
- **C-02** Nodes: ATmega8 preloaded legacy, out of scope, AGU legacy
  protocol only (ADR-0002).
- **C-03** Backbone: HC-12 433 MHz retained; LoRa/RS485 rejected for v1
  (ADR-0002).
- **C-04** App: Flutter, local-first (ADR-0005).
- **C-05** Existing pump, pipes, and valves are reused; no hardware
  replacement is assumed in v1.

## 4. Assumptions

A1–A4 from `docs/discovery/decision-memo.md` §5 (valve relay drive,
4 HP pump reusable with unknown starter, sensors optional for v1,
budget not a doc input). Additionally:

- **A5.** One gateway covers the whole 2 ha garden, pending the RF
  range test (NFR-03). If the test fails, a second gateway/repeater is a
  scope change, not a silent addition.
- **A6.** The ATmega8 nodes installed in the first deployment are the
  AGU legacy type (confirmed 2026-11-29); if the node type changes, Ben
  reports it and ADR-0002 is re-opened.

## 5. Out of scope (v1)

- ATmega8 node firmware (all versions).
- Fertiliser system (connection-ready only).
- LoRa / RS485 backbone.
- BLE local fallback (future option, not v1 — ADR-0005).
- Soil-moisture-driven closed-loop watering (sensors are optional inputs
  in v1; closed-loop control is v2).
- Any control logic in Node-RED or in the cloud (ADR-0001, ADR-0007).
