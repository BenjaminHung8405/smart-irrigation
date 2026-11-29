# ADR-0001: Gateway firmware in C/C++ with PlatformIO

- **Status:** Accepted 2026-11-29 by Ben
- **Deciders:** Ben, MitelAI (sponsor)

## Context

The gateway is an ESP32-S3 WROOM N16R8. Two candidate stacks were
considered: C/C++ with PlatformIO (as in the team's existing projects) or
Node-RED. The gateway must run local-first control — schedules, interlocks,
and pump protection — with the network down, and must meet sub-second
emergency-cut behaviour.

## Decision

Gateway firmware is written in **C/C++ with PlatformIO**.

**Node-RED is used only as an auxiliary layer** on a Pi/PC/cloud host for
MQTT plumbing, dashboards, and alerts (Telegram/Zalo/email). It is never
in the pump-safety loop and never runs on the gateway.

## Evidence

- `aeroponics-project` firmware: PlatformIO, `espressif32@^6.5.0`,
  ESP32-S3 Arduino, env `esp32-s3-n16r8` (16 MB flash, OPI PSRAM).
- `mushroom-cp` firmware: PlatformIO, `espressif32@6.5.0`, ESP32-S3
  N16R8, Arduino + ESP-IDF.
- Zero Node-RED in the control code of either project (only incidental
  hits inside `node_modules` READMEs).
- Node-RED needs a Linux-class host with hundreds of MB of RAM; it cannot
  run on a bare ESP32-S3. PlatformIO vs Node-RED is a category error, not
  a like-for-like choice.

## Consequences

- Reuse the proven N16R8 PlatformIO environment, RF codec, and scheduler
  patterns from `aeroponics-project` (see `docs/agu-porting-notes.md`).
- The team needs C/C++ firmware skills on the gateway; Node-RED skills
  apply only to the auxiliary host layer.
- Any future proposal to move control logic into Node-RED must re-open
  this ADR with a bench test showing the safety loop still holds.
