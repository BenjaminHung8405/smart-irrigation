# ADR-0007: Hardwired pump safety chain, fail-safe valves, bounded retry

- **Status:** Accepted 2026-11-29
- **Deciders:** Ben, MitelAI (sponsor)
- **Context:** The pump is 4 HP, direct-started today, unprotected
  against water loss, pipe blockage, or a closed valve. Firmware alone
  cannot be trusted with pump safety: firmware can crash, RF can drop,
  and the node cannot be forced OFF when RF is unavailable. (Claude.ai
  second-opinion review, 2026-11-29.)

## Decision

1. **Hardwired chain.** Pressure, dry-run, and (if fitted) flow switches
   are wired in series with the contactor/VFD enable. The chain stops
   the pump with gateway firmware dead. The chain is tested on the bench
   before any field run (`docs/test-plans/pump-safety-bench-test-plan.md`).
2. **Normally-closed valves.** All valves are normally-closed: loss of
   power or signal leaves the valve closed (fail-safe).
3. **Per-line feedback.** Valve state is verified per line (AGU `0x08`
   poll after black-box verification + pressure/flow evidence where
   fitted). ACK `0x5A` is never treated as actuation proof.
4. **Water hammer.** The gateway ramps the pump down before closing a
   valve; it never closes a valve under full pump pressure.
5. **Bounded stuck-valve retry.** At most 1 retry, pump stopped first,
   within a bounded time budget. After the retry fails: skip the line,
   latch the fault, report it. Unbounded retry is forbidden.
6. **Surge / lightning protection** on the RF, mains, and any wired
   interfaces at the cabinet.

## Consequences

- Pump safety does not depend on software, RF, Wi-Fi, MQTT, or the app.
- The safety chain is a hardware deliverable with its own bench-test
  record; "firmware handles it" is not an acceptable substitute.
- Starter type (direct / soft-starter / VFD) is unknown (Assumption A2):
  the chain must be designed to work with any of the three, and the
  starter actually found on site must be recorded in the field-test
  report.
