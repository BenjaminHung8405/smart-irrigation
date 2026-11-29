# Test Plan — Pump Safety Bench Test (Step 3/4)

- **Status:** Draft 2026-11-29 — no test in this file may be marked
  PASS without a dated evidence record (bench log / photo / meter reading).
- **Scope:** Pump + valves + hardwired safety chain, on the bench, before
  any field run. Authority: ADR-0007, SRS FR-07…FR-12.
- **Order matters:** run PS-01 first. Nothing else proceeds until the
  hardwired chain is proven.

## Test cases

| ID | Case | Procedure | Pass criterion |
|---|---|---|---|
| PS-01 | Hardwired chain, firmware dead | Wire pressure / dry-run / flow switches in series with the contactor/VFD enable. Kill gateway power (and RF). Trip each switch in turn. | Pump stops on every trip, with firmware dead. Any switch that fails to stop the pump FAILS the whole plan. |
| PS-02 | Pump never runs with all valves closed | Command pump ON with all valves closed (gateway + manual attempt). | Pump does not run; fault recorded. |
| PS-03 | Valve feedback over cycles | Cycle each valve type fitted, with real water and sediment, for the agreed cycle count (set before the test, record it). Log `0x08` poll vs physical position each cycle. | Feedback agrees with physical position on every logged cycle; any disagreement is a recorded defect, not a flake. |
| PS-04 | Water hammer | Close a valve at full pump pressure (fault-injection rig only, never on the live garden) vs the ramp-down sequence. Record pressure spike. | Ramp-down sequence keeps the spike within the agreed limit (set before the test, record it). |
| PS-05 | Stuck-valve retry bound | Jam a valve (rig). Observe the gateway: pump stopped first, at most 1 retry, bounded time, then skip + latch + alert. | Exactly the bounded sequence; no second retry, no pump run against the jammed valve. |
| PS-06 | Brownout | Brown out the gateway supply mid-watering and mid-NVS-write (repeat). | Pump off, valves closed on recovery; schedule intact or rolled back to the last good generation; fault/state recovered from persistent store. |
| PS-07 | Normally-closed fail-safe | Cut power to a valve (and to the node). | Valve closes (or stays closed) on power/signal loss. |
| PS-08 | Manual override | With app and network both down, start/stop watering from the cabinet buttons/portal. | Round starts/stops correctly; states visible locally. |
| PS-09 | OTA rollback | Push a deliberately bad image, let it fail to boot. | Gateway rolls back to the last good image automatically; pump stays off throughout. |
| PS-10 | Surge protection | Verify surge/lightning protection is fitted on RF, mains, and any wired interfaces (visual + datasheet check). | Fitted and documented per interface; missing protection is a FAIL, not a note. |

## Rules

- The bench rig uses real water and sediment for PS-03 — dry cycling
  proves nothing about a valve that will sit in irrigation water.
- Starter type actually found on site (direct / soft-starter / VFD)
  must be recorded in the bench-test report; the chain must be shown
  working with that starter.
