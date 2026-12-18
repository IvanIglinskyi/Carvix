# Adapter initialization and DTC scan

Status: implemented and tested against scripted adapter replies. Not run against a real adapter or vehicle.

## Adapter initialization (`src/obd/adapter-init.ts`)

Sequence: `ATZ` (banner expected), `ATE0`, `ATL0`, `ATS0`, `ATH0` or `ATH1` (from options), `ATSP0`. Every step must be confirmed before the next is sent. A failure names the command and the reason (no response, unexpected reply, adapter error). The `ELM327` banner is returned as the adapter identity for the compatibility log.

Not covered yet: the ATZ reset takes about a second on real clones. The command timeout must be set accordingly when a real adapter is used.

## DTC scan (`src/obd/dtc-scan.ts`)

Reads stored (03) and pending (07) codes. If either read fails, the whole scan fails, so a partial list is never shown as complete. "No codes" (NO DATA) is an explicit empty result.

## Diagnostics screen (`src/features/diagnostics/DiagnosticsScreen.tsx`)

- Not scanned → disconnected state (the default, since no transport exists yet).
- Scan OK → stored and pending sections, each with an explicit "none" message, and a note that descriptions are not loaded.
- Scan failed → error with the reason and no codes.
- Codes are shown as codes only. Descriptions are not invented. Clearing codes (mode 04) is not offered.

## Tests

- `adapter-init.test.ts`: sequence order, headers option, banner identity, stop at first rejected step, missing banner, silent adapter.
- `dtc-scan.test.ts`: codes with scan time, empty result, failed pending read fails the scan.
- `DiagnosticsScreen.test.tsx`: disconnected state, stored/pending lists, explicit empty messages, failure reasons, damaged responses.

Totals: 22 suites, 157 tests, all passing. Typecheck, lint and format pass.

## Still missing

- A transport and a running scan (needs the BLE or Wi-Fi binding).
- App background/foreground handling for scans and polling.
- DTC descriptions (needs a verified source).
- Mode 04 with confirmation and audit logging.
