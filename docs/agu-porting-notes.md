# AGU Porting Notes — from aeroponics-project

Source: `/Users/benjaminhung8405/Code/aeroponics-project/`
(audit HEAD `1735c22`). The source project carries significant technical
debt — port deliberately, not blindly.

## Reuse

- **N16R8 PlatformIO env** (`platformio.ini`, `esp32-s3-n16r8`):
  `espressif32@^6.5.0`, ESP32-S3 Arduino, 16 MB flash, OPI PSRAM.
- **`AguLegacyCodec` + `AguLegacyRfHost`**: HC-12 433 MHz UART (TX
  GPIO17 / RX GPIO18, 38400 baud), `[Length][Opcode][Params][CRC16-Modbus]`
  frames, `0x06`/`0x07` + ACK `0x5A`. See ADR-0002.
- **OFF-critical dispatch queue**: OFF cancels pending non-OFF commands;
  idempotent dispatch.
- **Lease / ACK / retry engine**: retry interval 1000 ms, command TTL
  2000 ms, duplicate cache, gateway heartbeat.
- **`sch_v2` NVS bundle** (atomic 50-byte record, magic + schema + CRC,
  generation counter) + autonomous fallback + DS1307 RTC
  (trust DS1307 > SNTP > backend).
- **MQTT topic hierarchy** (`aeroponics/device/{device_id}/...`), EMQX,
  QoS 1 commands, LWT offline, reconnect re-push of active treatments.
- **Fault-latch / reset pattern**: ON blocked while latched, authenticated
  reset; STALE safe-OFFs and blocks ON without latching FAULT.
- **Farmer Portal**: BOOT long-press 2.5 s → SoftAP captive portal
  `http://192.168.4.1` + TFT HMI.

## Do NOT port blindly

- **Modern v2 HMAC frame to nodes**: SOF `AA 55`, HMAC, session/sequence
  is gateway/model only. Never send it to an ATmega8 node (ADR-0002).
- **Mist-scale timings**: aeroponics defaults are spray 30 s, cooldown
  day 300 s / night 600 s, max ON 300,000 ms. Irrigation needs
  minutes–hours per line. Rescale the scheduler; do not copy constants.
- **15-node address cap**: `RF_MAX_NODE_ID = 0x0F`, groups G1=1–3,
  G2=4–7, G3=8–11, G4=12–15. This deployment needs 20 valves / 10 lines.
  Redesign addressing and grouping.
- **No pump–valve interlock**: aeroponics has none in the irrigation
  sense. Design it from scratch, including a hardwired safety chain.
- **No pressure/flow protection**: `HARDWARE_FLOW_SENSOR_PRESENT = false`;
  flow fault evaluator exists but has no sensor behind it. No pressure
  sensor/threshold code at all.
- **No stuck-valve retry-and-skip logic**: must be designed from scratch
  (bounded retry, pump stopped first, skip to next line, fault report).
- **No persistent store-and-forward**: RAM queues only. Telemetry is lost
  on gateway reboot / WAN loss. Add LittleFS/SD persistence.
- **No Flutter local fallback**: no BLE, no mDNS/local discovery for a
  mobile app. Build it.
- **Group-membership fallback mismatch**: `target-selector.ts`
  `DEFAULT_GROUP_MEMBERSHIP` maps nodes 1–4→1, 5–8→2, 9–12→3, 13–15→4,
  while firmware/backend map 1–3→1, 4–7→2, 8–11→3, 12–15→4. Do not copy
  the fallback; define one mapping, in one place.
- **ACK `0x5A` is receipt only**: it does not prove actuation, flow, or
  safe-OFF. Do not treat it as valve-state evidence; poll `0x08`
  GET_PUMP_STATE (after black-box verification) and use per-line feedback.
- **No version_id supersession rule** for individual commands: add one
  (version_id is the ordering authority; UTC timestamp informational
  only — RTC drifts offline).
