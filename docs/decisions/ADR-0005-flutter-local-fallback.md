# ADR-0005: Flutter app Dual-Path — cloud + local fallback

- **Status:** Accepted 2026-11-29
- **Deciders:** Ben, MitelAI (sponsor)
- **Context:** The farmer must control watering at the garden with the
  WAN down, and from anywhere with the WAN up. The aeroponics project
  has no Flutter local fallback (no BLE, no mDNS) — it must be built.

## Decision

The Flutter app uses **Dual-Path**, with this priority:

1. **Local path (first when reachable):** mDNS discovery, falling back
   to a configured local IP, HTTP to the gateway local API
   (authenticated). Latency target is LAN-local; the app shows "Local"
   mode. This path works with WAN down.
2. **Cloud path:** MQTT/HTTPS via the cloud when the local path is
   unreachable. The app shows "Cloud" mode.
3. **Offline state:** when neither path reaches the gateway, the app
   shows a clear red offline state and NEVER presents stale data as
   current (SRS FR-24).

**BLE is a future option, not v1.** No BLE work is in scope for v1.

## Consequences

- The app is UI/command only. It holds no watering state machine and
  never drives the pump; the gateway is the authority (ADR-0003).
- The local API and the cloud API must expose the same command set with
  the same `version_id` semantics, so a command issued on either path is
  ordered identically.
- mDNS names, local IPs, and the fallback order are configuration, not
  hard-coded per deployment.
