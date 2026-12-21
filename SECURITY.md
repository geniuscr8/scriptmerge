# Security policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.x     | ✅        |

## Reporting a vulnerability

**Please do not open a public issue for security problems.**

Use GitHub's private vulnerability reporting:
<https://github.com/geniuscr8/scriptmerge/security/advisories/new>

Include the affected version, a description of the impact, and reproduction
steps or a proof of concept. You can expect an acknowledgement within three
business days and a status update within ten.

## Scope

ScriptMerge is a local-first, client-side application: uploaded files are
processed in the browser/WebView and never sent anywhere. The most sensitive
areas are:

- HTML/JS parsing and script extraction (`src/App.jsx`, `src/lib/`)
- ZIP generation (`src/lib/zip.js`)
- The Electron shell (`electron/main.cjs`)
- The Capacitor Android project (`android/`)

## Security measures

- Electron runs with `contextIsolation`, `sandbox`, no Node.js integration in
  the renderer, a strict Content-Security-Policy, a privileged `app://`
  protocol, default-deny permissions, and navigation/window-open guards.
- The production HTML ships a CSP with no inline script allowance; the syntax
  validator uses `acorn` and never evaluates user code.
- No telemetry or network calls from the app.
- Release artifacts are built in CI, checksummed (`SHA256SUMS.txt`), shipped
  with an SBOM, and attested with build provenance. Configure code signing
  secrets to get signed binaries (see `CONTRIBUTING.md`).
