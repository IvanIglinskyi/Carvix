# Milestone 3 — OBD services (read-only)

Status: implemented and tested against fixtures and a scripted fake adapter. Not verified against a real vehicle or adapter.

## What is in place

- **Telemetry types** (`src/domain/telemetry.ts`): every reading is `valid` (value, unit, timestamp, source `obd`), `unsupported` (ECU does not report it), or `unavailable` (with a reason). Missing data is never 0. `freshness()` marks readings older than a limit as stale.
- **PID catalog and decoders** (`src/obd/pids.ts`): 9 standard mode 01 PIDs: 04, 05, 0C, 0D, 0F, 10, 11, 2F, 42. Decoders check the PID echo and data length. Also supported-PID bitmap parsing.
- **CAN lines and ISO-TP** (`src/obd/can-frames.ts`): parses lines with or without CAN headers (the caller states which, ATH1 or ATH0). Reassembles single and multi-frame messages. Detects sequence errors, truncation and bad PCI.
- **DTCs** (`src/obd/dtc.ts`): decodes modes 03 (stored) and 07 (pending) into P/C/B/U codes. `0000` is padding.
- **Readers** (`src/obd/readers.ts`): `readPid`, `detectSupportedPids` (follows 0x00/0x20/0x40… bitmaps), `readDtcs`. These use the serialized command client from Milestone 2.

## Rules followed (from CLAUDE.md)

- Supported PIDs come from the ECU's bitmap. An unsupported PID is never queried and is reported as unsupported.
- `NO DATA` on a PID read is `unavailable: no-data`. On mode 03 it means no stored codes, which is an empty successful list.
- Units and timestamps are attached to every value.
- Mode 04 (clear codes) is deliberately **not** implemented. It needs the confirmation flow first.

## Tests

- `pids.test.ts`: formulas for each PID, PID mismatch, truncation, bitmap parsing.
- `can-frames.test.ts`: header/no-header parsing, index prefixes, first-responder selection, ISO-TP single frame, multi-frame, sequence error, truncation, bad PCI.
- `dtc.test.ts`: code decoding for all four prefixes, padding, mode mismatch, odd-length payloads.
- `readers.test.ts`: full paths through the command client with a scripted adapter (valid, unsupported without a request, NO DATA, bus error, malformed, timeout, bitmap following, multi-frame DTCs, sequence error).
- `domain/telemetry.test.ts`: freshness boundaries.

Totals at this point: 16 suites, 128 tests, all passing. Typecheck, lint and format check pass.

## Assumptions and limits

- **Single responder.** When several ECUs answer, only the first CAN id is followed. Multi-ECU handling is not implemented.
- **Flow control** is handled by the adapter. We do not send flow-control frames ourselves.
- **Headers mode** must match the adapter's configuration (ATH0 or ATH1). The adapter init sequence (ATZ, ATE0, ATH0/ATH1, ATSP0) is not written yet.
- **Only standard mode 01 PIDs.** Mode 09 (VIN) and manufacturer-specific PIDs are not implemented. CLAUDE.md forbids inventing manufacturer addresses or protocols.

## Not done yet

- Adapter initialization sequence (needs a real adapter to confirm behaviour).
- Wiring to the UI: Live Data and Diagnostics still show the disconnected state.
- Telemetry pipeline (bounded store, polling schedule, stale handling on screen).
- Mode 04 with confirmation and audit logging.

## Next

- When the Android toolchain and an adapter are available: run the init sequence and read RPM and speed on a real vehicle, then record the adapter compatibility entry.
