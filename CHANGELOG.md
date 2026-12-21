# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Preloaded sample HTML with inline and external script tags so the workbench
  is ready to try immediately, plus a "Load sample scripts" button in the
  empty script list.
- Reusable `src/lib` helpers for uploads and script extraction (`scripts.js`),
  clipboard copying (`clipboard.js`), bundle ZIP export (`bundleExport.js`),
  ids (`id.js`) and filename slugs (`slugify`), shared by the app, merge
  pipeline and UI components.

### Fixed

- Bundle ZIP manifest and README now reference the actual `merged-bundle.js`
  entry name consistently.

### Changed

- Futuristic modern theme with charcoal deep black dark surfaces (now the
  default theme), cool platinum light mode, bright yellow gold primary and an
  electric deep blue secondary. Glass panels, ambient gold/blue auroras, a
  subtle technical grid, glowing accents and gradient primary buttons give the
  workbench a modern high-tech feel. The accent picker still offers yellow
  gold, deep blue, bronze, royal blue, emerald and rose.
  Saved v1 presets are migrated automatically (`indigo`/`amber` → `gold`,
  `violet` → `deepblue`, `cyan` → `royal`).
- Android adaptive launcher background, Electron window and Capacitor shell
  backgrounds now match the charcoal deep black `#07080a` canvas.
- Redesigned the footer credit badge with a gradient ring, gold icon medallion,
  gradient wordmark and hover sheen.
- Rewrote the README with app screenshots and a full GUI walkthrough.

### Fixed

- Android `styles.xml` referenced `@color/colorPrimary` and
  `@color/colorAccent` without defining them, which broke resource linking;
  added `res/values/colors.xml` with the brand colors.
- ESM output wrapper now emits an actual module (with an explicit `export {};`
  marker) and validation parses module code in module mode.
- Editing merge settings or organization name/license invalidates a previously
  built bundle so Copy, Download and Validate never use stale output.
- Uploads are read sequentially so script order matches upload order, and
  Reset discards in-flight reads.
- Stored/imported preferences and presets are validated and migrated (accent
  ids, enums, font scale, incomplete preset sections).
- Removed the non-functional telemetry toggle and unused privacy/ui settings;
  fixed the undeclared `indexedDB` reference in Clear local data.
- Hardened the Electron `app://` protocol handler and external URL handling.
- First-paint theme boot applies all custom-accent variables, migrates legacy
  storage and tolerates malformed values; brand shadow follows the accent.
- ZIP manifest uses the package version and one consistent timestamp; logo
  uploads validate image types.
- Removed unused dependencies, including vulnerable `xlsx` and `archiver`
  transitive packages (`npm audit` clean).

## [1.0.0] - 2026-12-21

### Added

- Script extraction from HTML and JS files with per-file progress.
- Merge pipeline: ordering, sorting by file or size, grouping, deduplication,
  header templates, custom separators, comment preservation and classic/IIFE
  output wrappers.
- Syntax validation of merged bundles (acorn, no code execution).
- Settings system with appearance, editor, merge, organization and privacy
  sections, plus shareable presets.
- Export as JS or ZIP, copy to clipboard, statistics cards.
- Packaging: Windows portable exe (Electron) and Android APK/AAB (Capacitor).
- CI/CD: lint, unit tests with coverage thresholds, web build, tag-driven
  release workflow with signing, SHA-256 checksums, SBOM and provenance
  attestations.
- Security hardening: strict CSP, sandboxed Electron renderer, default-deny
  permissions, navigation guards, no telemetry.
