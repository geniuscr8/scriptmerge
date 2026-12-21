# ScriptMerge

[![CI](https://github.com/geniuscr8/scriptmerge/actions/workflows/ci.yml/badge.svg)](https://github.com/geniuscr8/scriptmerge/actions/workflows/ci.yml)
[![Release](https://github.com/geniuscr8/scriptmerge/actions/workflows/release.yml/badge.svg)](https://github.com/geniuscr8/scriptmerge/actions/workflows/release.yml)

Extract every `<script>` from your HTML files, merge them into one bundle,
validate the syntax and export as JS or ZIP.

ScriptMerge is local-first: uploaded files are parsed on the device and never
sent anywhere. It ships as a web app, a Windows portable exe and an Android
APK.

## Features

- Preloaded sample HTML with inline and external script tags, plus a one-click
  "Load sample scripts" action after resetting.
- Drag & drop HTML and JS files with per-file script extraction and progress.
- Merge pipeline: keep order or sort by file/size, group by file, deduplicate,
  header templates, custom separators, comment preservation and classic/IIFE/ESM
  wrappers.
- Syntax validation of the merged bundle without executing it (`acorn`).
- Export as JS or ZIP, copy to clipboard, bundle statistics.
- Settings for appearance, editor, merge and organization branding, plus
  shareable JSON presets.
- Strict security posture: no telemetry, strict CSP, sandboxed Electron
  shell, default-deny permissions.

## Getting started

Requirements: Node.js >= 22.12 and npm 10+.

```bash
npm ci
npm run dev
```

Then open <http://localhost:5173>.

## Scripts

| Command                 | Description                                         |
| ----------------------- | --------------------------------------------------- |
| `npm run dev`           | Vite dev server with HMR                            |
| `npm run build`         | Production web build into `dist/`                   |
| `npm run preview`       | Preview the production build                        |
| `npm run lint`          | Oxlint                                              |
| `npm test`              | Vitest unit tests                                   |
| `npm run test:coverage` | Tests with coverage thresholds (70% minimum)         |
| `npm run build:exe`     | Windows portable exe into `release/` (Electron)      |
| `npm run android:sync`  | Build the web app and sync into the Android project  |
| `npm run android:open`  | Open the Android project in Android Studio           |
| `npm run android:apk`   | Debug APK                                           |

The scripts are wrapped with `scripts/native-preload.cjs` so they also work
from Android shared storage, where `/sdcard` is mounted `noexec`. The preload
is a no-op on other platforms.

## Desktop & Android builds

- **Windows portable exe** - Electron + electron-builder (`portable` target).
  The main process lives in `electron/main.cjs` and serves the built renderer
  over a privileged `app://` scheme with `contextIsolation`, `sandbox` and no
  Node.js integration.
- **Android APK/AAB** - Capacitor wraps the same web build in
  `android/` (min SDK 26, compile/target SDK 37). Release signing reads
  `android/keystore.properties`; without it the APK falls back to the debug
  key.

CI injects the version from the git tag, so `versionName`, `versionCode`
(`major*10000 + minor*100 + patch`) and the exe metadata always match the
release.

## CI/CD

- **CI** (`.github/workflows/ci.yml`) runs on every PR and push to `main`:
  lint, unit tests with coverage, web build and a dependency review on PRs.
- **Release** (`.github/workflows/release.yml`) runs on `v*` tags or manually:
  builds the portable exe, release APK and AAB, then publishes a GitHub release
  with `SHA256SUMS.txt`, an SBOM and signed build-provenance attestations.
  Code signing activates automatically when the signing secrets are set - see
  [CONTRIBUTING.md](CONTRIBUTING.md).

Tag a release with:

```bash
git tag v1.0.0
git push origin v1.0.0
```

## Project structure

```
electron/        Electron main process
android/         Capacitor Android project (Gradle)
src/
  components/    UI components
  lib/           Pure logic: merge, zip, preferences, presets, validation
  store/         Zustand app store
scripts/         Android shared-storage preload shim
.github/         CI/CD, Dependabot, templates, CODEOWNERS
```

## Security

See [SECURITY.md](SECURITY.md) for the security policy and how to report
vulnerabilities privately.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Changes are tracked in
[CHANGELOG.md](CHANGELOG.md).
