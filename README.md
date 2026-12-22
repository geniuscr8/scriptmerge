# ScriptMerge

[![CI](https://github.com/geniuscr8/scriptmerge/actions/workflows/ci.yml/badge.svg)](https://github.com/geniuscr8/scriptmerge/actions/workflows/ci.yml)
[![Release](https://github.com/geniuscr8/scriptmerge/actions/workflows/release.yml/badge.svg)](https://github.com/geniuscr8/scriptmerge/actions/workflows/release.yml)

**Extract every `<script>` from your HTML files, merge them into one bundle,
validate the syntax and export JS or ZIP — all on your device.**

ScriptMerge is a local-first developer workbench with a futuristic charcoal
deep black interface, deep rich green primary accent and electric deep blue
secondary. It ships as a web app, a Windows portable exe and an Android APK.

![ScriptMerge script workbench in the charcoal deep black theme](docs/screenshots/workbench-dark.png)

## App screens

### First-run welcome tour

On first launch, a three-screen tour introduces ScriptMerge, highlights the
main features and shows how to go from upload to export. Finishing or skipping
it stores a local marker so it never interrupts later visits; it can be
replayed anytime from the in-app documentation or by clearing local data.

![ScriptMerge first-run welcome tour introduction screen](docs/screenshots/onboarding-dark.png)

### In-app documentation

The built-in handbook opens from the book icon in the header or the
Documentation link in the footer. It covers quick start, sources and
extraction, merge rules, validation and export, settings, privacy and FAQ,
with a Replay welcome tour action.

![ScriptMerge in-app documentation handbook showing the Quick start section](docs/screenshots/docs-dark.png)

### Appearance settings & presets

The settings drawer covers appearance, editor behavior, merge defaults,
organization branding and privacy, with shareable JSON presets and one-click
settings export/import.

![ScriptMerge appearance settings with theme, accent, density and preset controls](docs/screenshots/settings-dark.png)

### Cool platinum light mode

Every surface re-themes cleanly to light mode while keeping the same layout,
contrast targets and green / deep blue brand accents.

![ScriptMerge script workbench in cool platinum light mode](docs/screenshots/workbench-light.png)

## Features

### Extract

- Drag & drop HTML, HTM and JS files, or browse for them.
- HTML files are parsed locally with `DOMParser`; every `<script>` tag is
  listed in document order with inline/external filters.
- Plain JS and MJS files become a single inline script each.
- Preloaded sample HTML with inline and external tags, plus a one-click
  "Load sample scripts" action after resetting.
- Sequential upload queue with per-file progress, cancellation-safe resets
  and per-file script counts.

### Merge

- Keep source order or sort by file name or script size.
- Group output by file, optionally deduplicate identical scripts and preserve
  or strip comments.
- Header template with `{scriptCount}`, `{inlineCount}`, `{externalCount}` and
  `{date}` placeholders, plus custom separators.
- Classic, IIFE and ESM output wrappers (ESM emits a valid module marker).
- Editing merge or organization settings automatically invalidates stale
  bundle output.

### Preview

- Live, syntax-highlighted preview of the merged bundle that updates as
  scripts, library snippets, merge settings and organization details change.
- Follows editor preferences for font size, line numbers, tab width and word
  wrap, with a wrapper badge and bundle size/line count.
- Read-only and passive: previewing never executes your code.

### Snippet library

- Built-in library of eight dependency-free helpers across DOM, Utility,
  Network and Storage categories: DOM ready, debounce, throttle, fetch JSON,
  async retry, safe storage, query params and clipboard.
- Add any snippet as a source script in one click — it appears in Step 2 with a
  `library` badge, merges like an uploaded file and can be removed cleanly.
- Category filters, inline highlighted source preview and a compact collapsed
  list with “Show all” on smaller screens.

### Validate & export

- Syntax validation with `acorn` — the bundle is parsed, never executed.
- Copy the bundle to the clipboard, download it as `merged-bundle.js`, or
  export a ZIP containing `merged-bundle.js`, `manifest.json` and `README.txt`.
- Live statistics for files, scripts, inline vs. external scripts and bundle
  size.

### Customize

- Futuristic modern theme: **charcoal deep black (default)**, cool platinum
  light mode, or follow the system theme.
- Green, deep blue, bronze, royal blue, emerald and rose accent presets, plus
  any custom hex color.
- Comfortable/compact density, sharp/default/round corners, 90–115% text
  scale, full/reduced/off motion and normal/high contrast.
- Editor preferences (font size, tab width, line numbers, word wrap), merge
  defaults and organization name/license/logo branding.
- Versioned preference schema with migrations, validation and shareable
  presets.
- Responsive layout tuned for phones and tablets: compact app bar, two-column
  stats that collapse cleanly on narrow screens, full-width controls, wrapped
  toolbars, scrollable code panels and touch-friendly buttons.

### Guidance & onboarding

- Three-screen first-run welcome tour: tool introduction, feature highlights
  and a three-step how-to, persisted after completion or skip.
- In-app documentation handbook with topical navigation, header placeholders
  reference table, FAQ and a Replay welcome tour action.

### Private & secure by design

- No telemetry, no accounts and no network uploads — files never leave the
  device.
- Strict production Content-Security-Policy.
- Sandboxed Electron renderer with `contextIsolation`, no Node.js integration
  and a hardened `app://` protocol handler.
- Default-deny permission and navigation policies.

## How it works

1. **Sources** — drop in HTML or JS files; ScriptMerge extracts all script tags
   locally.
2. **Extract** — review the scripts found, filter inline vs. external and
   remove anything you do not need.
3. **Preview** — the live syntax-highlighted preview updates automatically as
   scripts, library additions and settings change.
4. **Output** — merge, validate and copy or download the finished bundle.

## Getting started

Requirements: Node.js >= 22.12 and npm 10+.

```bash
git clone https://github.com/geniuscr8/scriptmerge.git
cd scriptmerge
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
| `npm run test:coverage` | Tests with coverage thresholds (70% minimum)        |
| `npm run build:exe`     | Windows portable exe into `release/` (Electron)     |
| `npm run android:sync`  | Build the web app and sync into the Android project |
| `npm run android:open`  | Open the Android project in Android Studio          |
| `npm run android:apk`   | Build a debug APK                                   |

The npm scripts are wrapped with `scripts/native-preload.cjs` so they also
work when the checkout lives on Android shared storage, where `/sdcard` is
mounted `noexec`. The preload is a no-op on other platforms.

## Desktop & Android builds

- **Windows portable exe** — Electron + electron-builder (`portable`, x64).
  The main process lives in `electron/main.cjs` and serves the built renderer
  over a privileged `app://` scheme with `contextIsolation`, `sandbox` and no
  Node.js integration.
- **Android APK/AAB** — Capacitor 9 wraps the same web build in `android/`
  (`com.scriptmerge.app`, min SDK 26, compile/target SDK 37). Release signing
  reads `android/keystore.properties`; without it the APK falls back to the
  debug key.

CI injects the version from the git tag, so `versionName`, `versionCode`
(`major*10000 + minor*100 + patch`) and the exe metadata always match the
release.

## CI/CD

- **CI** (`.github/workflows/ci.yml`) runs on every PR and push to `main`:
  lint, unit tests with coverage, production web build and dependency review
  on PRs.
- **Release** (`.github/workflows/release.yml`) runs on `v*` tags or manually:
  builds the portable exe, release APK and AAB, then publishes a GitHub release
  with `SHA256SUMS.txt`, an SBOM and signed build-provenance attestations.
  Code signing activates automatically when the signing secrets are set — see
  [CONTRIBUTING.md](CONTRIBUTING.md).

Tag a release with:

```bash
git tag v1.0.0
git push origin v1.0.0
```

## Tech stack

React 19 · Vite 8 · Zustand 5 · Acorn 8 · Tailwind CSS 4 · Headless UI ·
meteor-icons · Vitest 5 · Oxlint · Electron 45 · Capacitor 9.

## Project structure

```text
docs/screenshots/ App screenshots used in this README
electron/         Electron main process (secure app:// shell)
android/          Capacitor Android project (Gradle)
src/
  components/     UI components (upload, library, scripts, live preview,
                  merge output, settings, documentation handbook, tour)
  lib/            Pure reusable logic: merge, zip, preferences, presets,
                  validation, export, clipboard, formatting, ids, samples,
                  documentation content, onboarding state, library snippets,
                  syntax highlighting
  store/          Zustand app store with preference persistence
public/           Static assets and first-paint theme boot script
scripts/          Android shared-storage preload shim
.github/          CI/CD, Dependabot, issue templates and CODEOWNERS
```

## Security

See [SECURITY.md](SECURITY.md) for the security policy and how to report
vulnerabilities privately.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Changes are tracked in
[CHANGELOG.md](CHANGELOG.md).
