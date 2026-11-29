# Glossary — Smart Irrigation

- **Status:** Draft 2026-11-29. One definition per term; if a doc uses a
  term differently, that doc is wrong.

| Term | Definition |
|---|---|
| Line | One irrigation branch (Dãy 1–10). 10 lines in the first deployment. Exactly one line waters at a time (one shared pump). |
| Valve | One branch valve (Val1–Val20). 20 valves; each line has 2 valves in the first deployment. Normally-closed (fail-safe). |
| Node | One ATmega8 field node driving valve relay outputs over HC-12 RF. Preloaded legacy firmware, out of scope; spoken to as a black box via AGU legacy SCI. |
| Gateway | The ESP32-S3 WROOM N16R8 controller at the station. Owns the FSM, schedules, lease, timeout/retry, correlation, and safe-off. The authority for all control. |
| Round | One complete watering pass over all 10 lines in sequence. |
| Schedule | Per-line durations + seasonal profile, stored as an NVS bundle (`sch_v2`-style: magic + schema + CRC + generation counter). |
| Lease | A bounded time window for which a valve ON command is valid. The gateway owns the lease; expiry forces safe-OFF. The node is NOT assumed to enforce a lease. |
| Fault latch | A latched fault state that blocks ON for the affected line until an authenticated reset. Latched faults and fault codes persist across reboots. |
| STALE | A node that stopped replying to `0x08` GET_PUMP_STATE polls. STALE safe-OFFs and blocks ON for that node, but does NOT latch a permanent FAULT. |
| Backbone | The gateway↔node communication trunk. v1: HC-12 433 MHz (ADR-0002). |
| Local-first | Control runs on the gateway with the network down. The cloud and the app are sync/config only; neither drives the pump. |
| Version ID | A monotonically increasing number on every command/schedule. The ordering authority: only the newest `version_id` is accepted (FR-16). UTC timestamps are informational only. |
| Command ID | A northbound (MQTT/audit) correlation ID. It is NOT encoded in AGU frames; the gateway keeps the mapping in RAM. |
| ACK (`0x5A`) | The AGU legacy transaction receipt byte. Proves receipt only — never proof of actuation, flow, or valve state. |
| Store-and-forward | Persistent telemetry queue on the gateway (LittleFS/SD) that forwards when the network returns (ADR-0006). |
| Hardwired safety chain | Pressure / dry-run / flow switches wired in series with the contactor/VFD enable, stopping the pump with firmware dead (ADR-0007). |
