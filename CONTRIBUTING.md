# Contributing

Thanks for helping improve ScriptMerge. This project targets a professional
bar: every change should come with tests and pass the same checks CI runs.

## Prerequisites

- Node.js >= 22.12 and npm 10+
- For the Android build: JDK 21 and the Android SDK (compile SDK 37)
- For the Windows exe: Windows (electron-builder), or CI

## Setup

```bash
git clone https://github.com/geniuscr8/scriptmerge.git
cd scriptmerge
npm ci
npm run dev
```

## Scripts

| Command                 | What it does                                         |
| ----------------------- | ---------------------------------------------------- |
| `npm run dev`           | Vite dev server with HMR                             |
| `npm run build`         | Production web build into `dist/`                    |
| `npm run lint`          | Oxlint                                               |
| `npm test`              | Vitest unit tests                                    |
| `npm run test:coverage` | Unit tests with coverage thresholds (70% minimum)     |
| `npm run build:exe`     | Windows portable exe (Electron) into `release/`      |
| `npm run android:sync`  | Build the web app and sync into the Android project   |
| `npm run android:open`  | Open the project in Android Studio                    |
| `npm run android:apk`   | Build a debug APK                                    |

The npm scripts are prefixed with `scripts/native-preload.cjs` so they also
work when the checkout lives on Android shared storage (`/sdcard` is mounted
`noexec`). The preload is a no-op on other platforms.

## Code conventions

- Plain JavaScript/JSX, function components, hooks at the top level.
- Keep pure logic in `src/lib/` so it can be unit tested.
- Tests live next to the code as `*.test.js`.
- Conventional Commits for messages: `feat:`, `fix:`, `chore:`, `docs:`,
  `test:`, `ci:`, `refactor:`, `perf:`.
- No secrets, keystores, personal data or generated build output in commits.

## Pull requests

1. Fork/branch from `main`.
2. Keep the change focused and add tests for new logic.
3. Make sure `npm run lint`, `npm test` and `npm run build` pass.
4. Fill in the PR template; CI must be green before review.

`main` is protected: PRs, green CI and code-owner review are required.

## Releasing

Versions are driven by git tags (`v1.2.3`) and the `Release` workflow:

1. Update `CHANGELOG.md` and the version in `package.json` in a PR.
2. Merge to `main`.
3. Tag and push: `git tag v1.0.0 && git push origin v1.0.0`.
4. The workflow builds the portable exe, APK and AAB, then publishes a GitHub
   release with checksums, SBOM and provenance attestations.

Pushing a tag without a matching `package.json` version is allowed: the tag is
the source of truth for the artifacts. Android `versionCode` is derived as
`major*10000 + minor*100 + patch`.

### Code signing secrets

Configure these as repository secrets to produce signed artifacts. Without
them, builds still succeed but are unsigned (exe) or debug-signed (APK).

| Secret                          | Purpose                                      |
| ------------------------------- | -------------------------------------------- |
| `WINDOWS_CERTIFICATE`           | Base64 of the Windows code-signing `.p12`     |
| `WINDOWS_CERTIFICATE_PASSWORD`  | Password for that certificate                |
| `ANDROID_KEYSTORE_BASE64`       | Base64 of the release keystore                |
| `ANDROID_KEYSTORE_PASSWORD`     | Keystore password                            |
| `ANDROID_KEY_ALIAS`             | Key alias inside the keystore                |
| `ANDROID_KEY_PASSWORD`          | Password for the key                         |

Creating an Android keystore:

```bash
keytool -genkeypair -v -keystore release.keystore -alias scriptmerge \
  -keyalg RSA -keysize 4096 -validity 10000
base64 -w0 release.keystore   # -> ANDROID_KEYSTORE_BASE64
```

The `publish` job uses the `release` environment, so you can add protection
rules (required reviewers, tag restrictions) in the repository settings.
