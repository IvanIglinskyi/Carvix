# AGENTS.md

## 1. Project mission

Build a production-oriented, cross-platform automotive diagnostics and vehicle-management application for iOS and Android using React Native and TypeScript.

The product scope is defined by the supplied automotive application specification. It includes:

- Vehicle garage and vehicle profiles
- OBD-II adapter discovery and connection
- ECU identification and supported protocol detection
- DTC reading, clearing, explanations, and diagnostic history
- Live sensor data, dashboards, logging, and export
- Trips, service records, reminders, and reports
- A capability-gated foundation for manufacturer-specific diagnostics
- Future, separately validated modules for coding, adaptations, car control, and ECU programming

The application must work with real vehicle/adapter data. Never present fabricated telemetry, fabricated DTCs, or simulated command success as real vehicle state.

## 2. Product principles

1. **Truthful capability reporting:** show `Supported`, `Unsupported`, `Not tested`, or `Unavailable` distinctly. Explain why a feature is unavailable.
2. **Safety first:** read-only diagnostics precede write operations. Never issue a potentially vehicle-affecting command without compatibility checks and explicit confirmation.
3. **Offline first:** core OBD communication, garage data, diagnostic history, and live data must work without internet. Internet is optional for sync and reference-data updates.
4. **Modular protocols:** keep transport, adapter commands, OBD services, manufacturer protocols, and UI independent.
5. **Testability:** every protocol parser and state transition must be testable without a physical vehicle.
6. **Platform honesty:** do not claim iOS Bluetooth Classic SPP support. Generic Classic SPP is not available to ordinary iOS apps; use supported BLE, Wi-Fi, or approved accessory paths. Android Classic support requires native Android implementation and runtime permissions.
7. **No fake buttons:** every visible action must work, be explicitly disabled with a reason, or be marked as planned and excluded from production UI.
8. **Incremental delivery:** finish and validate a narrow vertical slice before starting the next major subsystem.

## 3. Recommended technology baseline

Use the latest mutually compatible stable versions at project initialization; pin versions in the lockfile and record upgrades.

- React Native with TypeScript (prefer a native-capable setup; do not target Expo Go)
- React Navigation
- Zustand for local application state
- TanStack Query for remote/cacheable server state only
- SQLite for durable on-device data
- Zod for runtime validation and schemas
- React Hook Form for forms
- Reanimated for motion
- Victory Native or another actively maintained RN chart library after a compatibility spike
- Jest and React Native Testing Library
- Maestro for end-to-end smoke tests
- Kotlin native module for Android Bluetooth Classic where required
- Swift native module only where required by supported iOS accessory/transport APIs

Do not add a dependency before checking maintenance status, React Native compatibility, native build requirements, licensing, and platform support.

## 4. Architecture

Use feature-first, layered architecture. UI must not issue raw OBD commands.

Suggested layers:

- `app/`: app entry, providers, navigation, theme, localization
- `features/`: screens and feature-specific UI/state
- `domain/`: entities, value objects, use cases, repository contracts
- `data/`: SQLite implementations, repositories, mappers
- `obd/transport/`: BLE, Wi-Fi, Android Classic transport abstractions
- `obd/adapters/`: ELM327 adapter session and adapter capability profiles
- `obd/protocols/`: ISO 15765 CAN, ISO 9141-2, ISO 14230 KWP2000, SAE J1850 PWM/VPW where technically supported
- `obd/services/`: OBD-II service implementations (Mode 01, 03, 04, 07, 09, 0A, and supported Mode 02 data)
- `obd/parsers/`: response framing, PID parsing, DTC parsing, VIN parsing
- `vehicle-data/`: vehicle profiles, ECU catalog, PID metadata, units, capability registry
- `services/`: export, notifications, sync, logging
- `shared/`: reusable components, utilities, constants, types
- `native/`: native platform modules and platform-specific setup
- `docs/`: architecture decisions, adapter compatibility, protocol notes, test procedures

Keep these boundaries:

- Transport moves bytes; it does not interpret DTCs or render UI.
- Adapter session manages adapter initialization and command lifecycle.
- Protocol layer handles framing/addressing and protocol-specific behavior.
- OBD service layer implements diagnostic services.
- Parsers convert raw responses into typed domain values.
- Repositories persist data.
- Use cases coordinate domain operations.
- Screens display use-case state and never know ELM command strings.

## 5. Core domain contracts

Create typed contracts before implementing screens:

- `Vehicle`: id, make, model, generation, year, VIN (optional), engine, fuel, transmission, drivetrain, odometer, metadata
- `Adapter`: id, transport, manufacturer/model (if known), firmware (if known), capabilities, lastSeenAt
- `ConnectionState`: disconnected, discovering, connecting, initializing, identifying, connected, reconnecting, failed
- `VehicleCapabilities`: supported transports, OBD protocol, supported services/PIDs, ECU modules, write-operation capabilities
- `LiveDataSample`: vehicleId, pid, value, unit, timestamp, source, quality/status
- `DiagnosticTroubleCode`: code, status (stored/pending/permanent), ECU/module, description source, timestamp, freeze-frame reference
- `DiagnosticSession`: vehicleId, adapterId, startedAt, endedAt, protocol, result
- `ServiceRecord`: vehicleId, task, date, odometer, notes, cost (optional)
- `Trip`: timestamps, distance, speed summaries, GPS consent/data (optional), sampled telemetry references

All sensor values must include units and timestamps. Distinguish unavailable, unsupported, stale, and valid readings. Do not use `0` as a substitute for missing data.

## 6. OBD and adapter engineering rules

- Implement a transport interface such as `connect()`, `disconnect()`, `write()`, `read()`, and connection-state events.
- Add explicit timeouts, cancellation, serialized command execution, response framing, and bounded retries.
- Do not assume every ELM327 clone correctly implements the full command set.
- Detect adapter identity/firmware when possible, but treat responses as untrusted.
- Initialize adapters through a documented, configurable command sequence; record failures and raw diagnostic logs.
- Parse multi-line and multi-frame responses correctly. Support CAN ISO-TP reassembly where applicable.
- Validate checksums/framing where required by the protocol.
- Maintain a capability registry per adapter, protocol, vehicle, and ECU.
- Do not infer support solely from a PID existing in a generic list; verify ECU support responses.
- Do not send Mode 04 clear-DTC commands without a clear confirmation and warning that readiness monitors may reset.
- Keep raw responses available in opt-in diagnostic logs, with secrets and personal identifiers redacted.
- Never send manufacturer-specific commands based on guesses or forum snippets. Require documented, reviewed protocol definitions and vehicle-specific compatibility tests.

## 7. Platform requirements

### Android

- Request only necessary Bluetooth permissions for the Android API level.
- Handle Bluetooth enablement, runtime permission denial, discovery restrictions, and lifecycle changes.
- Implement Bluetooth Classic through Kotlin where supported.
- Test on real Android devices and a representative range of OS versions.

### iOS

- Use CoreBluetooth for BLE accessories.
- Support Wi-Fi adapters where the adapter exposes a documented network/socket interface and iOS networking permissions allow it.
- Do not promise generic Bluetooth Classic SPP access.
- Handle app backgrounding and iOS connection lifecycle limitations explicitly.
- Test on real iPhones and supported adapters.

### Shared

- Hide platform differences behind transport interfaces.
- Never block the JS thread with parsing, high-frequency telemetry, or native I/O.
- Use native modules for platform-specific radio and socket behavior where required.
- Document adapter-specific compatibility and known limitations.

## 8. Data persistence and privacy

- SQLite is the source of truth for offline vehicle data.
- Use migrations; never mutate the schema without a migration.
- Store timestamps in UTC and format locally.
- Store units explicitly; support metric and imperial display preferences.
- VIN and trip/GPS data are personal data: collect only when needed, explain why, and provide deletion/export controls.
- GPS tracking must be opt-in and visibly indicated.
- Do not log VIN, precise GPS, or other personal data by default.
- If cloud sync is added, define authentication, encryption in transit, access control, retention, and conflict resolution before implementation.

## 9. Safety and write-operation policy

Read-only features are the initial product scope. Any future write operation (coding, adaptation, actuator test, remote control, ECU flash) must have all of the following:

1. Exact vehicle/ECU/adapter compatibility confirmed by a maintained capability record.
2. Protocol definition sourced from authorized/documented material.
3. Preconditions and required voltage stated and checked where measurable.
4. Clear explanation of risk and expected result.
5. Explicit user confirmation immediately before execution.
6. Operation timeout, cancellation/abort behavior where safe, and structured result.
7. Audit log of request, compatibility checks, confirmation, result, and timestamp.
8. Recovery/backup plan appropriate to the operation.

Never bypass immobilizers, anti-theft systems, safety interlocks, access controls, or manufacturer authentication. Do not implement ECU flashing through generic ELM327 adapters. Do not imply a failed or unsupported operation succeeded.

## 10. UI and accessibility

Visual direction: premium automotive, dark graphite/black surfaces, restrained red accent, clear typography, subtle glass-like surfaces, refined motion, and custom dashboard components. Do not copy another app's screen pixel-for-pixel.

- Default language: Russian; also support Ukrainian and English.
- All user-facing strings must use localization keys.
- Provide metric/imperial units.
- Use accessible labels, adequate contrast, scalable text, and touch targets.
- Respect reduced-motion preferences.
- Do not make color the only indicator of status.
- Dashboard values must show units, data freshness, and unsupported states.
- 3D vehicle visualization is decorative/informational only unless real vehicle signals are mapped to it; never infer door/hood/trunk state without a supported signal.

## 11. Quality gates

Before marking a task complete:

- TypeScript typecheck passes.
- Lint and formatting pass.
- Relevant unit and component tests pass.
- Protocol parser tests include valid, malformed, partial, delayed, and multi-frame responses.
- No secrets or personal data are committed.
- Loading, empty, error, disconnected, unsupported, and stale states are implemented.
- Android/iOS differences are documented.
- Manual test steps are recorded for hardware-dependent functionality.
- No placeholder behavior is presented as real functionality.

For OBD work, add fixtures from documented examples and clearly labeled simulator fixtures. Simulator mode must be visibly labeled and never silently replace a failed real connection.

## 12. Delivery roadmap

### Phase 0 — Discovery and technical spikes

- Confirm target React Native setup and native build pipeline.
- Verify candidate BLE, Wi-Fi, SQLite, chart, and 3D libraries.
- Build a minimal BLE scan/connect spike on iOS and Android.
- Build Android Classic transport spike.
- Test at least one known adapter on real hardware.
- Record supported adapter/phone matrix and architecture decisions.

### Phase 1 — Foundation

- Initialize project, navigation, theme, localization, lint, tests, CI.
- Add SQLite and migrations.
- Add domain types, repository interfaces, logging, error model.
- Build app shell and tab navigation.

### Phase 2 — Garage and dashboard shell

- Add/edit/select vehicles.
- Add vehicle details and local persistence.
- Build dashboard with honest unavailable/disconnected states.
- Add settings for language, units, and privacy.

### Phase 3 — OBD read-only vertical slice

- Adapter discovery and transport connection.
- Adapter initialization and protocol detection.
- Read VIN and supported PID list where available.
- Read Mode 01 live PIDs.
- Persist a diagnostic session.
- Add connection diagnostics and raw logs.

### Phase 4 — Diagnostics

- Read stored, pending, and permanent DTCs where supported.
- DTC metadata catalog and source attribution.
- Freeze Frame and readiness monitors where supported.
- Add explicit-confirmation clear-DTC flow.
- Generate/share diagnostic report.

### Phase 5 — Live Data

- Selectable PIDs, gauges, charts, multi-value dashboard.
- Sampling-rate controls and backpressure.
- Recording, replay, export, and threshold alerts.
- Battery/connection status and stale-data indicators.

### Phase 6 — Ownership features

- Trips (only when recording is enabled and permissions granted).
- Service records and mileage/date reminders.
- Diagnostic and maintenance history.
- Before/after comparison.

### Phase 7 — Manufacturer-specific expansion

- Add one make/model/ECU family at a time.
- Build reviewed protocol profiles and hardware compatibility tests.
- Add ECU topology and module diagnostics only when proven.
- Add coding/adaptation only after a separate safety review.

### Phase 8 — Control and programming research

- Treat car control and ECU flash as separate product programs.
- Require authorized hardware/SDKs and manufacturer-specific validation.
- Do not ship unsupported or unsafe operations.

## 13. Required engineering workflow

For every task:

1. Read this file and the relevant feature documentation.
2. Inspect existing code before editing.
3. State a short implementation plan and files expected to change.
4. Implement the smallest complete vertical slice.
5. Add/update tests.
6. Run typecheck, lint, and relevant tests.
7. Summarize files changed, behavior delivered, commands run, and known limitations.
8. Update docs when architecture, supported hardware, or behavior changes.

Do not rewrite large parts of the project without a concrete reason. Prefer focused, reviewable changes.

## 14. Definition of done

A feature is done only when it is connected to the correct data source, has error/loading/unsupported states, persists required data, is tested, is documented, and has been manually validated on every platform/hardware combination claimed as supported.
