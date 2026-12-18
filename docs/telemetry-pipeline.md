# Telemetry pipeline and Live Data screen

Status: implemented and tested. Not connected to any real adapter, so the app shows no values yet.

## Pieces

- **Store** (`src/domain/telemetry-store.ts`): latest reading per PID. Bounded by the PID count, so it does not grow over time. Each change produces a new snapshot, which lets React detect it.
- **Poller** (`src/obd/live-poller.ts`): cycles the requested PIDs through the serialized command client and writes each result to the store. Skips PIDs the ECU doesn't support. `start()` and `stop()` are idempotent; `stop()` cancels the pending wait, so nothing is sent afterwards.
- **Session** (`src/features/live-data/telemetry-session.ts`): the app-wide store. Nothing writes to it until a transport and a poller are wired in.
- **Screen** (`src/features/live-data/LiveDataScreen.tsx`):
  - no readings → "No data source" (no values);
  - valid + fresh (≤ 3 s) → value, unit, "Live";
  - valid + old → value dimmed, "Stale";
  - unsupported → "Not supported by this vehicle";
  - unavailable → the reason (no data, timeout, bus error, …).
  - Freshness re-evaluates every second, so a value turns stale without a new reading.

## Tests

- Store: latest-per-PID, new snapshot per change, subscribe/unsubscribe, clear.
- Poller: writes results with status, skips unsupported PIDs, repeats per cycle, stops sending after `stop()`, `start()` twice does not double polling.
- Screen: empty state, fresh value, stale value, unsupported, unavailable reason, live update after mount.

Totals: 19 suites, 142 tests, all passing. Typecheck, lint and format pass.

## Not done yet

- **Transport binding:** nothing creates a poller yet. This needs the native BLE or Wi-Fi transport from Milestone 2.
- **App lifecycle:** pause polling when the app goes to the background (`AppState`) and resume on foreground. Belongs with the transport binding.
- **Adapter init** (ATZ, ATE0, ATH, ATSP): still missing.
- **Diagnostics screen:** DTC list not wired to the screen.
- **DEMO / SIMULATOR:** deliberately not added. A simulator must be labelled and kept separate from live data.
