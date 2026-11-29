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

## Status

Step 0 initiation. Target: Dec 2026 or Jan 2027. Budget TBD.
See [docs/charter.md](docs/charter.md).
