# Test Plan — RF Black-Box (Step 3/4)

- **Status:** Draft 2026-11-29 — no test in this file may be marked
  PASS without a dated evidence record (serial log / capture / photo).
- **Scope:** Gateway ↔ ATmega8 node over HC-12 433 MHz, AGU legacy SCI
  (ADR-0002). Nodes are black boxes: every claim about node behaviour
  needs observed evidence, not code reading.
- **Authority:** ADR-0002, SRS FR-13…FR-17, `docs/agu-porting-notes.md`.

## Test cases

| ID | Case | Procedure | Pass criterion |
|---|---|---|---|
| RF-01 | `0x08` GET_PUMP_STATE reply | Send `[Length][0x08][nodeId][CRC]` to a real node; capture the reply bytes | Reply is exactly 1 byte, `0` (OFF) or `1` (ON), matching the valve's physical state |
| RF-02 | `0x08` as liveness | Poll `0x08` while toggling the valve via `0x06`/`0x07`; record RTT | State flips track the physical valve; no reply → node marked STALE, safe-OFF, no FAULT latch |
| RF-03 | PING behaviour | Send `0x05` PING to a live node | Record what the node actually does. If it returns nothing (as in aeroponics), PING is FORBIDDEN as a liveness signal — record it as such |
| RF-04 | ACK vs actuation | Send `0x06` ON, capture ACK `0x5A`, then check the physical valve | ACK alone is recorded as "receipt only"; actuation is proven only by `0x08` poll / pressure / flow evidence |
| RF-05 | Range through canopy | Gateway at the station, node at the farthest line (real 100–150 m), pump/VFD running; run 100 command cycles | ≥ the agreed success rate (set before the test, record it) with no unexplained loss; record RSSI/quality if the radio exposes it |
| RF-06 | Duplicate / out-of-order / stale | Replay a previous frame; send an older `version_id` after a newer one; send a duplicate command | Duplicates are idempotent (no double actuation); older `version_id` is rejected; no state change from a stale frame |
| RF-07 | RTC drift | Run the gateway offline for the planned soak period; compare DS1307 time against a reference at the end | Drift recorded; schedule execution stays correct within the recorded drift (UTC timestamp is informational only) |
| RF-08 | Power loss mid-watering | Cut gateway power mid-round, restore, observe | Pump off, valves closed on boot (safe-OFF); fault/state recovered from persistent store; no line resumes watering silently |
| RF-09 | Power loss mid-NVS-write | Cut power during a schedule write (repeat) | Either the new generation lands whole or the last good generation remains; a corrupt bundle never runs a schedule |
| RF-10 | `0x0E` telemetry path | Send READ_RAM_BURST (count = 8) to a real node; capture the 11-byte response | Response is `[0x0A][8 RAM bytes][crc_lo][crc_hi]` with valid CRC; bytes are recorded, not interpreted beyond the codec |
| RF-11 | Addressing for 20 valves | Exercise the full 20-valve / 10-line address map | Every valve addressable; no collision with the old 15-node cap; one mapping defined in exactly one place |

## Rules

- A test that "works on the bench" is not a field pass: RF-05, RF-08,
  and RF-09 need field evidence.
- Any opcode beyond `0x06`/`0x07`/`0x08` stays UNVERIFIED until its own
  row exists here with a PASS record.
