# API Contract — Smart Irrigation

- **Status:** Draft 2026-11-29
- **Authority:** ADR-0004 (MQTT), ADR-0005 (Dual-Path), ADR-0006
  (store-and-forward). Changing any topic, payload, or code here requires
  updating the governing ADR in the same change.
- **Rules:**
  1. `version_id` is the ordering authority for every command and
     schedule. Only the newest `version_id` is accepted; older ones are
     rejected. UTC timestamps are informational only (RTC drifts offline).
  2. `command_id` exists only northbound (MQTT/audit); it is NEVER
     encoded in AGU frames — the gateway keeps the mapping in RAM.
  3. All payloads are JSON unless stated otherwise. All multibyte
     integers on the AGU wire are little-endian (ADR-0002).

## 1. MQTT topics

Base: `irrigation/device/{device_id}` (do NOT reuse the `aeroponics/`
prefix).

| Topic | Dir | QoS | Payload |
|---|---|---|---|
| `.../status` | GW → cloud | 1 (retained) | `{"state":"online"\|"offline","version_id":n,"uptime_s":n,"faults":[...]}` |
| `.../telemetry/line/{line_id}` | GW → cloud | 0 | `{"line":n,"valve":"open"\|"closed"\|"stale"\|"fault","water_l":n,"duration_min":n,"version_id":n,"ts":"ISO-8601"}` |
| `.../telemetry/pump` | GW → cloud | 0 | `{"state":"on"\|"off","pressure_ok":bool,"version_id":n,"ts":"..."}` |
| `.../alert/{fault_code}` | GW → cloud | 1 | `{"code":"...","line":n,"valve":n,"action":"...","version_id":n,"ts":"..."}` |
| `.../ack/{command_id}` | GW → cloud | 1 | `{"command_id":"...","result":"ok"\|"rejected"\|"timeout","version_id":n}` |
| `.../command/round` | cloud → GW | 1 | `{"command_id":"...","version_id":n,"action":"start"\|"stop"\|"pause"\|"resume","lines":[n]}` |
| `.../command/line/{line_id}` | cloud → GW | 1 | `{"command_id":"...","version_id":n,"action":"start"\|"stop"\|"skip","duration_min":n}` |
| `.../command/schedule` | cloud → GW | 1 | `{"command_id":"...","version_id":n,"bundle":{...}}` (NVS bundle, CRC + generation — ADR-0003) |
| `.../command/node/{node_id}/fault-reset` | cloud → GW | 1 | `{"command_id":"...","version_id":n,"auth":"..."}` (authenticated reset only) |
| `.../lwt` | broker | 1 (retained) | `{"state":"offline"}` via Last-Will |

## 2. Gateway local HTTP API

Base: `http://<gateway-local-ip>/api/v1` (mDNS name configured per
deployment). Authenticated (ADR-0008); same command set and
`version_id` semantics as MQTT.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/status` | Line/valve/pump states, faults, `version_id`, gateway time |
| `POST` | `/round` | `{"action":"start"\|"stop"\|"pause"\|"resume","version_id":n}` |
| `POST` | `/line/{id}` | `{"action":"start"\|"stop"\|"skip","duration_min":n,"version_id":n}` |
| `GET`/`PUT` | `/schedule` | Read / replace schedule bundle (new `version_id` required) |
| `POST` | `/fault-reset` | `{"line":n,"auth":"..."}` — authenticated reset only |
| `GET` | `/telemetry?since=<version_id>` | Drain the persistent queue (ADR-0006) |

Error shape (all endpoints): `{"error":{"code":"...","message":"..."}}`
with HTTP 400 (bad input), 401 (auth), 409 (stale `version_id`), 423
(line fault-latched).

## 3. Fault codes

| Code | Meaning | Pump action |
|---|---|---|
| `VALVE_STUCK` | Valve did not change state after bounded retry | Stop pump, skip line, latch |
| `WATER_LOSS` | Dry-run / water-loss input tripped | Stop pump, latch |
| `PRESSURE_HIGH` | Abnormal pressure | Stop pump, latch |
| `PRESSURE_LOW` | Pressure below threshold with pump on | Stop pump, latch |
| `NODE_STALE` | Node stopped replying to `0x08` polls | Safe-OFF that node, no latch |
| `RF_TIMEOUT` | Command ACK/timeout exceeded | Retry per policy, then report |
| `SCHEDULE_INVALID` | NVS bundle failed CRC/generation check | Safe-OFF, keep last good bundle |
| `QUEUE_FULL` | Persistent telemetry queue full | Drop oldest non-fault first; never drop fault records silently |
| `OTA_FAILED` | OTA image failed to boot | Roll back to last good image |

Fault codes persist across reboots (ADR-0008) and are reported in
`.../status` and `.../alert/{fault_code}`.

## 4. Cloud sync

- The cloud syncs telemetry and push alerts, and pushes schedule/config
  down as data. It never drives the pump directly.
- On gateway reconnect, the backend re-pushes active schedules/config
  (~10 s after reconnect); the gateway accepts only a newer
  `version_id` (ADR-0004).
- Back-filled telemetry carries its original gateway timestamp and
  `version_id`; the cloud must not re-order it by arrival time.
