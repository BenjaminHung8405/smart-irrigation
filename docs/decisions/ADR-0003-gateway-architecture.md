# ADR-0003: Gateway owns the FSM, lease, timeout/retry, correlation, and safe-off

- **Status:** Accepted 2026-11-29
- **Deciders:** Ben, MitelAI (sponsor)
- **Context:** Field nodes are preloaded ATmega8 black boxes (ADR-0002).
  They provide no assumed schedule, lease, fault latch, telemetry, or
  heartbeat. Some component must own the watering state machine and all
  safety behaviour. The gateway is the only component that can.

## Decision

The gateway owns, in full:

1. **The irrigation FSM** — IDLE → WATERING(line) → NEXT → DONE/STOP,
   plus FAULT and STALE handling. Exactly one line waters at a time.
2. **The lease** — every valve-ON is valid only inside a bounded lease
   window owned by the gateway. Lease expiry forces safe-OFF. The node
   is never assumed to enforce a lease.
3. **Timeout / retry / correlation** — retry interval 1000 ms, command
   TTL 2000 ms (aeroponics engine values; re-measure for irrigation
   scale). Retries re-send the identical frame; a new logical command
   gets a new `sequence`/`version_id`. Responses are correlated to the
   dispatched command; uncorrelated feedback is discarded and cannot
   change state.
4. **Safe-off** — boot state is safe-OFF. Invalid config, STALE node,
   lease expiry, fault, or power-loss recovery all end with the pump off
   and valves closed until an explicit, valid command.

## Schedule storage

- Schedules and configuration live in **NVS** as a bundle in the
  `sch_v2` style: atomic record (magic + schema + CRC + generation
  counter). A write is atomic: either the new generation lands whole or
  the last good generation remains. A corrupt bundle means groups stay
  safe-OFF; it never means "run the old schedule anyway".
- **RTC trust order: DS1307 > SNTP > backend.** The gateway keeps its own
  time; the backend time is the lowest-trust source.
- Telemetry and logs do NOT live in NVS (LittleFS/SD — ADR-0006).

## Consequences

- All watering logic is testable on the gateway alone, without nodes.
- The gateway is a single point of failure for control; that is accepted
  and mitigated by the hardwired safety chain (ADR-0007) and the physical
  manual override (ADR-0008).
- Any future "node-side schedule" proposal must re-open this ADR with
  black-box evidence that the deployed node actually supports it.
