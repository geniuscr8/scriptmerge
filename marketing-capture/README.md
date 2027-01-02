# Marketing capture

Playwright screenshots (desktop + mobile) and a short walkthrough video for
ScriptMerge, plus a browsable gallery and manifest.

## Run

```bash
# project dependencies (skip Electron postinstall when only capturing web)
npm ci --ignore-scripts
npm --prefix marketing-capture install
npx --prefix marketing-capture playwright-core install chromium-headless-shell ffmpeg

# from the repo root
node marketing-capture/capture.mjs
```

The script starts the Vite dev server on `http://127.0.0.1:8015` if nothing is
already listening there. `initLocalStorage` marks the first-run tour as done
so captures show the workbench. Useful flags: `--no-mobile`, `--no-video`,
`--port 8016`, `--out <dir>`. Output lands in `marketing-capture/output/`
(ignored by git); open `output/index.html` for the gallery.
