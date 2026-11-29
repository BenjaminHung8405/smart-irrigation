# Use Cases — Smart Irrigation (Step 1)

- **Status:** Draft 2026-11-29
- **Actors:** Farmer (primary user at the garden), MitelAI operator
  (remote monitoring), Gateway (system), Mobile app (Flutter).
- **Authority:** `docs/discovery/srs.md`, `docs/charter.md`. Requirement
  IDs refer to the SRS.

## UC-01 — Start / stop watering now

- **Actor:** Farmer (app, local or remote).
- **Preconditions:** Gateway on; no fault latched on the target line;
  pump interlock chain healthy.
- **Main flow:**
  1. Farmer opens the app, sees line states (FR-24: stale data is never
     shown as current).
  2. Farmer starts a round (all lines) or a single line.
  3. Gateway opens the first valve, verifies state via `0x08`
     GET_PUMP_STATE, starts the pump only after a valve is confirmed
     open (FR-07, FR-13, FR-15).
  4. Each line runs its configured duration, then the gateway ramps the
     pump down, closes the valve, and moves to the next line (FR-02,
     FR-08).
  5. Round completes; per-line water and times are logged (FR-21).
- **Alternates:**
  - WAN down: the same flow runs over the local path (ADR-0005); the
    app shows "local" mode.
  - A line is latched FAULT: the round skips it and reports why (FR-09).
  - Farmer stops mid-round: gateway ramps the pump down, closes the
    open valve, logs the stop (FR-03).

## UC-02 — Schedule a round

- **Actor:** Farmer.
- **Preconditions:** A schedule bundle exists in NVS (FR-26).
- **Main flow:**
  1. Farmer sets per-line durations and a seasonal profile (FR-06).
  2. The app sends the schedule with a new `version_id`; the gateway
     stores it atomically (generation counter, CRC) and confirms.
  3. The gateway runs the round autonomously at the scheduled time,
     with no app and no network (FR-05, NFR-01).
- **Alternates:**
  - Power loss before the round: on boot the gateway loads the last
    good schedule generation; the missed round is logged (FR-05,
    NFR-06).
  - A stale schedule (older `version_id`) arrives after a newer one:
    it is rejected (FR-16).

## UC-03 — Skip a line

- **Actor:** Farmer, or the gateway itself on a stuck valve.
- **Main flow:** Farmer skips a line (app) or the gateway skips it after
  the bounded stuck-valve retry (FR-10); the round continues; the skip
  and its reason are logged and shown in the app (FR-04).

## UC-04 — Handle a stuck-valve alert

- **Actor:** Farmer (receives alert), Gateway.
- **Main flow:**
  1. Gateway detects the valve fault (no state change on `0x08` poll
     / pressure anomaly).
  2. Gateway stops the pump first, retries the valve at most once
     within a bounded time budget (FR-10).
  3. Retry fails: line is skipped, fault latched with a persisted fault
     code, phone alert sent naming the line/valve and the action taken
     (FR-22).
  4. Farmer inspects the valve physically, fixes it, and performs an
     authenticated fault reset (FR-09); the latch clears only then.
- **Alternates:** The fault is a false alarm (sensor/valve feedback
  disagreement) — the reset path is the same; the event stays in the
  audit log (NFR-08).

## UC-05 — Handle a water-loss stop

- **Actor:** Gateway, Farmer.
- **Main flow:**
  1. Pressure / dry-run input (or the hardwired chain) trips.
  2. The pump stops safely — including by the hardwired chain with
     firmware dead (FR-11).
  3. Fault latched, alert sent ("Water loss — pump stopped safely",
     FR-22), round paused.
  4. Farmer restores water, resets the fault; the round resumes or is
     re-scheduled by the farmer.

## UC-06 — Check status offline at the garden

- **Actor:** Farmer at the garden, WAN down.
- **Main flow:** Farmer opens the app (local path, mDNS/local IP —
  ADR-0005) or the cabinet portal/display (FR-28) and sees current line
  states, the running round, and any fault. Data is live from the
  gateway; nothing stale is presented as current (FR-24).

## UC-07 — Remote monitoring (MitelAI operator)

- **Actor:** MitelAI operator.
- **Main flow:** Operator views telemetry (per-line state, water, fault
  codes) and adjusts schedules remotely; changes arrive as
  config/schedule with a new `version_id` (FR-16). The cloud never
  drives the pump directly (FR-29).
- **Alternates:** WAN down at the garden — telemetry is queued
  persistently on the gateway and forwarded on reconnect (FR-23,
  ADR-0006); the operator sees the last confirmed state marked with its
  age.
