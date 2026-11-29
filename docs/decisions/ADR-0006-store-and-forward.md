# ADR-0006: Persistent store-and-forward telemetry

- **Status:** Accepted 2026-11-29
- **Deciders:** Ben, MitelAI (sponsor)
- **Context:** Aeroponics loses telemetry on gateway reboot / WAN loss:
  its queues are RAM-only. For irrigation, lost watering records mean
  lost proof of what was watered, and lost fault records mean lost
  safety evidence.

## Decision

- Telemetry, events, and the audit log live in a **persistent queue on
  LittleFS/SD**, drained over MQTT when the network returns.
- The queue is **bounded** with an explicit drop policy, recorded in
  `docs/api-contract.md`: oldest non-fault records drop first; fault
  records and audit entries NEVER drop silently — if the queue is full,
  the gateway stops accepting new non-fault telemetry and reports
  "queue full" rather than overwriting fault evidence.
- **RAM-only queues are NOT acceptable** for telemetry or audit data.
  A gateway reboot must not lose queued records.
- NVS is for schedules/config only (ADR-0003); telemetry/logs live on
  LittleFS/SD, never in NVS.

## Consequences

- WAN outages produce back-filled telemetry, not gaps.
- Flash wear must be managed (bounded queue, batched writes); the
  implementation must state its wear budget in the QA file.
- The drop policy is part of the contract: changing it requires an
  `api-contract.md` update in the same change.
