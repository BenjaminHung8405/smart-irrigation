# ADR-0008: OTA with rollback, watchdogs, persisted fault codes, manual override

- **Status:** Accepted 2026-11-29
- **Deciders:** Ben, MitelAI (sponsor)
- **Context:** The gateway sits at a garden station; a failed update or a
  wedged firmware must not stop watering or leave the pump in an unknown
  state. The farmer must be able to control watering with the app and
  network both unavailable.

## Decision

1. **OTA with rollback.** Gateway firmware updates over-the-air with an
   A/B (or equivalent) scheme: a failed boot rolls back automatically
   to the last good image. A failed update never bricks the gateway and
   never leaves the pump running.
2. **Watchdogs.** The gateway runs hardware + task watchdogs; a watchdog
   reset ends in safe-OFF (pump off, valves closed), never in resuming
   an interrupted watering step.
3. **Persisted fault codes.** Fault codes and the fault latch survive
   reboots (dedicated persistent store, not RAM). A fault clears only by
   authenticated reset, never by reboot.
4. **Physical manual override.** Buttons + local display/portal at the
   cabinet (Farmer Portal pattern: BOOT long-press → SoftAP captive
   portal) allow start/stop of watering with the app and network both
   unavailable.
5. **Local-API auth.** The gateway local API requires authentication;
   the SoftAP portal is not an open control channel.

## Consequences

- Updates are safe to ship remotely, but every OTA release still needs
  the bench-test record (pump-safety plan) before field rollout.
- The manual override is a tested path, not a hope: the field-test
  checklist must exercise it.
