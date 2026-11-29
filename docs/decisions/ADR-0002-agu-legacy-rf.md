# ADR-0002: ATmega8 nodes speak AGU legacy SCI over HC-12 433 MHz

- **Status:** Accepted 2026-11-29 by Ben
- **Deciders:** Ben, MitelAI (sponsor)

## Context

Field nodes are preloaded ATmega8 legacy devices. Their firmware source is
not available and must not be modified. The only interface is the
communication code table, which matches the AGU legacy protocol already
used in `aeroponics-project`. The gateway must drive the nodes as a black
box over HC-12 433 MHz RF.

## Decision

The gateway implements **AGU legacy SCI** (`AguLegacyCodec` +
`AguLegacyRfHost` pattern) over HC-12 433 MHz UART.

**Backbone: HC-12 433 MHz retained** (decided 2026-11-29 by Ben). LoRa
and RS485 Modbus RTU were considered and NOT chosen — both would require
replacing node RF hardware (LoRa) or trenching cable (RS485), while HC-12
reuses the existing AGU nodes. A field range test through canopy with the
pump running is still required before trusting coverage.

```text
[Length][Opcode][Params...][CRC_LO][CRC_HI]   CRC = CRC16-Modbus over
[Length][Opcode][Params...], little-endian trailer.
```

No SOF, no HMAC, no session, no sequence, no production `command_id` on
the wire. `command_id` exists only northbound (MQTT/audit); the gateway
keeps the correlation mapping in RAM.

## Opcode table

| Opcode | Name | Payload | Status |
|---|---|---|---|
| `0x05` | PING | `[0x05, value, nodeId]` | **UNVERIFIED** — a live node accepts and CRC-validates the frame but returns no reply; never use as a liveness signal |
| `0x06` | PUMP_ON | `[0x06, nodeId]` | Verified |
| `0x07` | PUMP_OFF | `[0x07, nodeId]` | Verified |
| `0x08` | GET_PUMP_STATE | `[0x08, nodeId]` | Response 1 byte: `0` = OFF, `1` = ON. Also serves as liveness ping. **Field verification still required** — black-box test on the real node before trusting the reply |
| `0x09` | WRITE_EEPROM | `[0x09, addr_hi, addr_lo, value]` | Unverified — black-box test before use |
| `0x0E` | READ_RAM_BURST | `[0x0E, addr_lo, addr_hi, count, nodeId]`, count = 8 | Response `[length=0x0A][8 RAM bytes][crc_lo][crc_hi]`; this is the real telemetry path. Unverified — black-box test before use |

Examples (CRC16-Modbus): pump ON node 9 = `04 06 09 F3 A7`;
pump OFF node 9 = `04 07 09 F2 37`.

Legacy ACK is a single byte `0x5A`. It proves only that the transaction
was accepted — not GPIO actuation, pump operation, flow, or safe-OFF.

## Explicitly NOT the protocol

The modern v2 frame in `aeroponics-project` (`docs/RF_PROTOCOL.md`) —
SOF `AA 55`, version `0x02`, 16-byte HMAC-SHA256 tag, boot session, sequence
— is a **gateway/model frame only. It is never sent to an ATmega8 node.**
Confusing the two frames is the easiest way to break the southbound link.

## Dead code to remove when porting

`READ_EEPROM` is aliased to the same opcode value `0x08` as
`GET_PUMP_STATE` in `agu_legacy_codec.h`, distinguished only by payload
length. `encodeReadEeprom` has zero callers. Delete the alias when porting
so nobody reintroduces the collision.

## What the node does NOT provide (do not assume)

Until black-box RF/hardware evidence exists, the node provides none of:
autonomous scheduling, EEPROM schedule persistence or auto-resume, a
lease/deadman timer, a fault latch, safe-OFF after RF loss, HMAC/session/
sequence/anti-replay, unsolicited telemetry, heartbeat, async fault
reports, driver/current/flow feedback, or a known firmware version.

The gateway owns the FSM, lease, timeout/retry, correlation, and safe-OFF.
When RF is unavailable the gateway cannot force a remote state change;
physical interlock or independently verified node behaviour is required
for that safety claim.
