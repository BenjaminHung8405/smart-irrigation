# Reference — TinyML & Edge AI Architecture (ESP32-S3)

- **Status:** Reference only. Read 2026-11-29. NOT v1 scope — v1 stays deterministic (see §4).
- **Source:** Google Doc “Phát triển hệ thống TinyML tại biên phát hiện bất thường, đánh giá độ tin cậy và phục hồi dữ liệu cảm biến độ ẩm đất”
  - Doc URL: <https://docs.google.com/document/d/1lDg3WtjujdjlfC7v-M4QBWzIQYJNqdn5nNGmy1CWeFE/edit>
  - Tab 1 (6 layers): `?tab=t.0` — “Kiến Trúc TinyML & Edge AI Trên Vi Điều Khiển: 6 Tầng Kỹ Thuật Đưa Mô Hình Ra Thực Địa”
  - Tab 2 (dual-loop control): `?tab=t.mm3o8nxhffxj` — “KIẾN TRÚC ĐIỀU KHIỂN PHỨC HỢP TẠI BIÊN: TỐI ƯU TƯƠNG TÁC VẬT LÝ VÀ TRIỂN KHAI TINYML TRÊN ESP32-S3”
  - The source file has 6 further tabs (research plan, thesis plan, appendix, handbook, …) that were NOT read.
- **Summary style:** this file paraphrases the source in our own words. Numbers below are the source's reported figures, kept as reported (not re-verified on our hardware).

## 1. Six technical layers for taking a model into the field (Tab 1)

Core thesis: most inference failures in resource-constrained IIoT come from the
embedded platform architecture, not from the ML algorithm. Fix the six layers
below before considering on-device inference.

1. **Static ring buffer.** Fixed-size buffer, no dynamic allocation (no heap
   fragmentation). On overflow: drop the new sample (drop-tail) and increment
   a loss counter, so silent data loss becomes an observable metric.
   Acceptance: ≥10,000 unit-test cycles (empty, full, index wraparound, loss
   counter integrity) on host before flashing.
2. **Non-blocking FSM + ISR.** No hard blocking delays; time-based finite
   state machines driven by a tick counter. Must-not-miss events go through a
   hardware interrupt that only sets a flag; all work happens in the
   background loop. Acceptance: 20/20 randomly triggered events recorded
   (100% detection).
3. **Sensor protocol exceptions + fail-safe stream.** Hard timeout on every
   peripheral transaction; never wait forever for an ACK and never hold the
   last good value. Each sample carries a validity flag (`is_valid`); on
   sensor loss, report “Sensor Lost”. Re-init the bus after a back-off and
   recover a valid stream within 2 s of the physical link returning.
   Acceptance: 30 min of intermittent physical cable plug/unplug, measuring
   total samples, timeout errors, and the largest gap between valid samples.
4. **RTOS task separation + anti-congestion.** Three tasks by priority:
   sampling (highest, fixed 100 ms period), comms/commands (medium), logging
   / I/O (lowest). Inter-task data flows through bounded queues; the reader
   never waits on the logger, and log data may be dropped with a drop counter
   when the queue is full. Mutexes guard shared resources (e.g. Serial).
   Acceptance: with the log stream blocked for 2 s, ≥99% of sample periods
   stay inside [90 ms, 110 ms].
5. **Dual-bank flash + remote recovery (A/B OTA).** Two firmware slots plus
   bootloader; the new image goes to the passive slot and must self-test
   (connect + send a first valid message) to be marked VALID, otherwise the
   bootloader rolls back. While offline, measurements go to a local queue and
   are sent back with rate limiting on reconnect. Note: Wi-Fi L2 association
   does not imply an IP (L3) or an Internet route. Acceptance: router
   disconnected for 60 s with a stable sample chain; faulty-image upload
   rolls back without physical access.
6. **Heuristic baseline first + hardware-aware TinyML.** Build the best
   non-AI baseline first (dynamic thresholds on time-domain statistics such
   as RMS, peak-to-peak, kurtosis, plus an N-consecutive-samples debounce
   filter). Size the model to the hardware, not the reverse: for a 520 KB
   SRAM / 1 MB OTA-slot chip, weights under 250 KB Flash and working arena
   under 150 KB. Run the model in shadow mode beside the baseline on the
   same live stream. Acceptance matrix (source): Flash ≤250 KB inside a 1 MB
   OTA slot; peak arena ≤136 KB (≤30% of system RAM); latency <50 ms per
   cycle (must not disturb the 100 ms sample period); earlier detection than
   baseline by ≥10%; false-alarm rate ≤ baseline.

Platform rollout order in the source: bare-metal/RTOS MCU does all six layers
in order; Linux edge gateways skip layers 1–3 (kernel drivers abstract them)
and focus on layers 4–6; host simulation can test layers 1–4 with plain C/C++
and mock drivers.

## 2. Dual closed-loop edge control on ESP32-S3 (Tab 2)

A fully edge-native station: an ESP32-S3 (Xtensa LX7 dual-core, 512 KB SRAM)
runs two local closed loops with no cloud or intermediate gateway dependency.

- **Loop 1 — soil hydration (pure deterministic automation).** The real
  problem is hydraulic transport lag (capillary delay), not prediction. An
  instant on/off threshold keeps pumping while the sensor has not yet seen
  the new water, causing runoff. Fix without AI: pulse-dosing — pump 2 min,
  forced rest 20 min (rest exceeds the capillary lag; ~67% of local
  saturation reached). Reported result: bottom runoff loss 22.7% → 0.4%,
  with no hour of plant water deficit. A 3-hour moisture-prediction model
  scored MAE 0.154% (vs FAO formula 0.237%, hold-last-value baseline
  0.346%) yet consumed MORE water in real control than the static threshold
  law, because early watering does not change the plant's actual
  consumption. Conclusion in the source: AI is redundant for the soil loop.
- **Loop 2 — daily light integral (DLI), where automation breaks.** Lettuce
  needs DLI ≈ 17 mol/m²/day (Cornell); too little cuts biomass, too much
  over consecutive days causes tipburn. The shade net still transmits 30% of
  light, so DLI_actual = DLI_morning + 0.3 × DLI_afternoon. Fixed thresholds
  chatter on passing clouds; pure accumulation waits too long and the 30%
  afternoon leak overshoots; physics extrapolation fails in tropical
  monsoon afternoons (convective storms uncorrelated with morning clarity —
  e.g. 16/07: curtain pulled too early, plants received ~12.5 mol, 26%
  short). A tiny tree ensemble (150 trees, max depth 3, 11 features from the
  light sensor + on-chip clock, 450 if-comparisons per inference, ~12 KB
  Flash, C float arithmetic) predicted the remaining afternoon DLI and cut
  the annual mean DLI deviation to +0.2 mol (vs +2.4 fixed threshold, +1.8
  hand-tuned schedule, −1.5 physics extrapolation), validated out-of-time
  (trained on 2024, tested on independent 2025 weather data). Adding
  temperature/humidity sensors improved total error by <0.1%, so they were
  pruned from the BOM.
- **Supervisory guardrail over AI.** The model never has full authority over
  the hardware. Adaptive rule: after 2 consecutive days over the threshold,
  the next day's target drops by 1 mol (17 → 16). Longest tipburn run is
  capped at 2 days; annual mean deviation lands at +0.2 mol.
- **Coupled plant physics.** The loops interact through evapotranspiration:
  with optimal shading, watering activations fell from 240/week to 132/week
  (−45% pump wear, less mineral leaching).
- **Five-step Edge AI process (source):** (1) fix the physical layer and
  deterministic automation first (sensor lag, safety filters) before
  collecting training data; (2) self-labeling pipeline — log locally, the
  day's actual outcome becomes the ground truth for the morning's data;
  (3) strict baseline — if AI does not beat the best heuristic/physics
  baseline by 15–20%, drop the AI; (4) minimal model trained on
  out-of-time data, prefer shallow trees or linear regression over deep
  nets; (5) compile the model to static C arrays, verify float error on the
  chip, and always wrap model output in a heuristic guardrail.

## 3. What applies to smart-irrigation

| Source idea | Applies to | Status |
|---|---|---|
| Static ring buffer + drop counter (§1.1) | Gateway firmware task structure (ADR-0003) | Backlog — adopt when the sampling task is written |
| Validity flag, never hold stale values (§1.3) | Fault/STALE handling (spec-freeze §2, ADR-0003) | Already aligned in principle — keep as a check in review |
| RTOS 3-task separation + bounded queues (§1.4) | Gateway firmware task structure (ADR-0003) | Backlog — adopt in the firmware task split |
| A/B OTA + self-test/VALID marking + rate-limited store-and-forward (§1.5) | ADR-0008 (OTA) + ADR-0006 (store-and-forward) | Gap — ADR-0008 currently states rollback only in general terms; add self-test marking and rate limiting when ADR-0008 is next revised |
| Heuristic baseline before any AI; AI must beat it by 15–20% or be dropped (§1.6, §2 process step 3) | Project rule for any future AI work | Rule — record as a project constraint, v1 has no AI in the control loop |
| Capillary transport lag / pulse-dosing (§2 loop 1) | SRS timing: per-line durations are minutes–hours, and rest/settling time must be part of the schedule model | Note for SRS revision — lag is currently not modelled |
| Supervisory guardrail over model output (§2.6.1) | Any future model output | Rule for v2 — model output is advisory until a guardrail rule approves it |

## 4. Explicit non-goals for v1

- No TinyML in the watering control loop. v1 is deterministic (thresholds,
  schedules, interlocks) per the frozen spec.
- No new sensors justified by a model. The source's own ablation result
  (<0.1% gain from temperature/humidity sensors) supports keeping sensors
  optional in v1.
- Do not import the source's DLI/shade-net model: it targets lettuce under a
  shade net, not durian irrigation. Only the method (baseline-first,
  out-of-time validation, guardrail, static C) transfers.
