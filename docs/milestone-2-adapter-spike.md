# Milestone 2 — Adapter transport spike

Status: **partly done, blocked on hardware and toolchain.**

## Done without hardware

- `src/platform/obd-transport.ts`: transport contract (connect with abort signal, disconnect, write, data stream, state stream). Kinds: `ble`, `wifi`, `classic`, `fake`.
- `src/obd/elm-response.ts`: pure ELM327 normalizer. Handles echo, prompt, CR/LF/CRLF, `SEARCHING...`, `NO DATA`, `?`, bus errors, adapter `ERROR`, `STOPPED`, multi-frame CAN lines.
- `src/obd/command-client.ts`: serialized command client. One command in flight at a time. Timeouts return a result, not an exception. Transport failures return a result. Each command unsubscribes after settling.
- Tests: 22 passing, using a `FakeObdTransport` (no radio). Fixtures cover the normalizer rules and the client's serialization, timeout, transport failure and late-output behaviour.

## Blocked: needs a development build and a physical device

- BLE scan and connect on a real iOS device and a real Android device. CoreBluetooth needs macOS and Xcode; Android needs JDK and Android SDK.
- Native BLE library: not chosen yet. Per `AGENTS.md`, verify compatibility with SDK 58, New Architecture and both platforms before adopting it. Likely `expo-dev-client` plus a config plugin, but this is unverified.
- Android Classic spike: separate Kotlin module, runtime permissions. Not started.
- Compatibility record for one supported adapter: needs the adapter in hand.

## Environment on this host (checked)

- Java: not installed.
- Android SDK: not installed (`ANDROID_HOME` unset, no `adb`).
- Xcode: not available (Windows host).

## Not in scope for this spike

- OBD service parsing (PIDs, DTCs). Milestone 3 territory.
- ISO-TP reassembly. Needed before multi-frame payloads are used.
- Telemetry pipeline and stale-data handling.

## Next steps once the environment exists

1. Install JDK and Android SDK; `npx expo run:android` on a device.
2. Choose and verify the BLE library against SDK 58 and New Architecture.
3. Scan/connect spike on a physical device, with the adapter model recorded.
4. Wire `ObdTransport` to the native implementation and run `ObdCommandClient` against `ATZ` and `ATI`.
