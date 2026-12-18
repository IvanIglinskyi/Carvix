# Milestone 0 — Project Foundation: working checklist

Source of truth: `AGENTS.md`, `CLAUDE.md`. Legend: `[x]` done, `[~]` done with a documented deviation, `[ ]` open.

## Stage 1 — Environment and compatibility

- [x] 1.1 Node 22.17 / npm 10.9.
- [x] 1.2 Expo project scaffolded (blank-typescript, SDK 58, RN 0.88.2, React 19.3.0).
- [~] 1.3 Host toolchain: Java/JDK, Android SDK and Xcode are **not installed** on this Windows host. Native device builds are therefore unverified (see 10.5).
- [x] 1.4 `npx expo-doctor` — 20/20 checks pass.
- [x] 1.5 Libraries installed with `npx expo install` (SDK-matched): expo-router, react-native-screens, react-native-safe-area-context, expo-sqlite, expo-localization, expo-constants, expo-linking, expo-asset, expo-font, expo-system-ui, @expo/vector-icons. Plus i18next, react-i18next, jest, jest-expo, @testing-library/react-native, eslint, eslint-config-expo, prettier.
- [x] Check: `npx expo install --check` — up to date.
- [~] Deviation: `react-dom@19.3.0` added explicitly. Without it npm resolves 19.3.1 through expo-router and fails against pinned `react@19.3.0`. Documented in `docs/architecture.md`.

## Stage 2 — Project identity

- [x] 2.1 Renamed to AutoMind (`app.json` name/slug/scheme, `package.json` name). Folder stays `Carvix`.
- [x] 2.2 `.env.example` with placeholder names only.
- [x] 2.3 `.gitignore`: added `.env`. `ios/` and `android/` were already ignored.
- [~] 2.1b Bundle id `com.automind.app` is a placeholder. Confirm before store submission.

## Stage 3 — TypeScript strict, ESLint, Prettier

- [x] 3.1 `tsconfig.json`: strict, `noUncheckedIndexedAccess`, `noImplicitOverride`, `noFallthroughCasesInSwitch`, alias `@/*` → `src/*`, `types: ["jest"]`.
- [x] 3.2 `eslint.config.js`: expo flat config + `no-explicit-any` error, unused vars error, `consistent-type-imports`, `no-console` warn, prettier last.
- [x] 3.3 `.prettierrc.json`, `.prettierignore`; scripts `typecheck`, `lint`, `format`, `format:check`, `test`, `test:watch`.
- [x] Checks: typecheck, lint, format:check all pass.

## Stage 4 — Folder architecture

- [x] 4.1 `src/app`, `src/features`, `src/components`, `src/domain`, `src/theme`, `src/i18n`, `src/db`, `src/lib`, `src/test` created.
- [~] 4.1b `src/data/` and `src/platform/` are deferred to Milestone 1 / 2 (no empty folders shipped).
- [x] 4.2 `docs/architecture.md` written.
- [x] Checks: typecheck passes.

## Stage 5 — Design system (Premium Automotive)

- [x] 5.1 `src/theme/tokens.ts`: colors, spacing, radii, typography, motion.
- [x] 5.2 Dark-first; no color literals in components.
- [x] 5.3 Primitives: `Screen`, `AppText`, `Surface`, `Button`, `StatusPill`, `EmptyState`, `ErrorState`, `ModeBanner`, `ConnectionStatusCard`.
- [x] 5.4 `useReducedMotion` hook added. No animations exist yet, so nothing consumes it.
- [x] Tests: tokens contract, primitives, ConnectionStatusCard states, ErrorState retry.

## Stage 6 — Navigation (five primary sections)

- [x] 6.1 Expo Router (mandated by AGENTS.md, built on React Navigation). Documented.
- [x] 6.2 Tabs Home, Diagnostics, Live Data, Garage, More in `src/app/(tabs)/`.
- [x] 6.3 Each tab shows a disconnected / empty state with no fabricated data.
- [x] 6.4 `simulator` modal, DEV only, labelled `DEMO / SIMULATOR` banner. Reachable from More in `__DEV__`.
- [x] Test: five tabs render; switching to Garage shows its empty state.

## Stage 7 — Localization (RU default, UK, EN)

- [x] 7.1 i18next + react-i18next + expo-localization. Resources `ru` (default), `uk`, `en`.
- [~] 7.1b Russian added as the default because `CLAUDE.md` requires it. Not in the original request.
- [x] 7.2 Translation keys only. Typed through `i18next.d.ts`.
- [x] 7.3 Fallback: device locale if supported, otherwise `ru`.
- [x] Tests: key parity across locales, no empty values, language resolution.

## Stage 8 — SQLite and migrations

- [x] 8.1 `expo-sqlite`, opened in `src/db/database.ts`.
- [x] 8.2 Pure migration runner on `PRAGMA user_version`; each migration transactional; newer schema refused.
- [x] 8.3 `0001_baseline` creates only `app_meta`. Domain tables arrive in Milestone 1.
- [~] 8.4 Repository interface deferred to Milestone 1, where the first table needs it. The runner itself is tested against a fake driver.
- [x] Tests: fresh apply, partial apply, idempotence, rollback on failure, refusal of newer schema, validation of the list.
- [x] `DatabaseProvider` gates rendering on DB readiness, with loading, error and retry states.

## Stage 9 — Testing

- [x] 9.1 jest, jest-expo, @testing-library/react-native v14, @types/jest.
- [x] 9.2 `jest.config.js` (jest-expo preset, `@/` mapper, ignores native folders).
- [x] 9.3 Scripts `test`, `test:watch`.
- [x] 9.4 Suites: tokens, locales, language, migration runner, components, navigation. **6 suites, 26 tests, all passing.**

## Stage 10 — Verification

- [x] 10.1 typecheck, lint, format:check, test — all pass.
- [x] 10.2 `npx expo-doctor` — 20/20.
- [x] 10.3 `npx expo export --platform android` and `--platform ios` — both bundles build.
- [x] 10.4 `npx expo prebuild --no-install --clean` — Android native project generates with the config plugins. On this Windows host only the Android folder was produced; iOS generation needs a macOS host. `android/` and `ios/` are git-ignored.
- [ ] 10.5 **Not verified:** running the app on a device or emulator, and building native iOS/Android binaries. Requires Android SDK + JDK here, and Xcode on macOS. Manual step.

## Stage 11 — Completion report

- [ ] 11.1 Summary to the user, including the deviations marked `[~]` above. Next task: Milestone 1 — Garage vertical slice.

## Non-goals for Milestone 0 (kept out on purpose)

- No Bluetooth scanning, BLE or Classic code, OBD parsing or ELM commands.
- No Expo Go-based native work.
- No React Native or Expo major version upgrades.
- No domain tables and no repository layer.
- No commit. Changes are left in the working tree for review.

## Open items for the user

1. Confirm the bundle id `com.automind.app` and display name `AutoMind`.
2. 22 moderate npm audit findings (mostly dev tooling). Not auto-fixed because `npm audit fix --force` can break Expo compatibility.
3. Install JDK + Android SDK (and Xcode on a Mac) to run the native build for 10.5.
