# ADR-0004: MQTT contract — topics, QoS, LWT, reconnect re-push

- **Status:** Accepted 2026-11-29
- **Deciders:** Ben, MitelAI (sponsor)
- **Context:** The gateway needs a northbound channel for telemetry,
  alerts, and schedule/config sync. The aeroponics MQTT hierarchy is
  proven; the irrigation scale (20 valves / 10 lines, minutes–hours)
  differs. The full wire format is in `docs/api-contract.md`.

## Decision

- **Broker:** MQTT (EMQX-style), topic base
  `irrigation/device/{device_id}` (new namespace — do NOT reuse the
  `aeroponics/` prefix).
- **Commands (cloud → gateway):** QoS 1. The gateway acknowledges; the
  cloud retries on missing ACK. Commands carry `command_id` (northbound
  only) and `version_id` (ordering authority).
- **Telemetry (gateway → cloud):** retained state per line + event
  stream; JSON payloads; the gateway heartbeat is the liveness signal.
- **LWT:** the gateway registers a Last-Will `offline` message; the
  cloud marks the device offline on LWT, never on mere silence.
- **Reconnect re-push:** on (re)connect, the backend re-pushes active
  schedules/config (~10 s after gateway reconnect, aeroponics pattern);
  the gateway accepts only a newer `version_id`.
- **No persistent store-and-forward is claimed for MQTT itself** — the
  persistence lives in the gateway queue (ADR-0006); MQTT is the
  transport that drains it.

## Consequences

- The cloud can lose the gateway and recover without losing commands:
  re-push + `version_id` make reconnects idempotent.
- Telemetry gaps during WAN loss are back-filled from the gateway queue
  (ADR-0006), not silently dropped.
- Any change to topic names or payload schemas requires an
  `api-contract.md` update in the same change.
