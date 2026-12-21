// Default sample workspace preloaded on first launch so the workbench is
// immediately usable. Mirrors what extractScripts() produces for an HTML file.

import { byteLength } from './format';

const ANALYTICS_URL = 'https://cdn.example.com/analytics.js';

const CONFIG_SCRIPT = [
  'const appConfig = {',
  "  name: 'ScriptMerge sample',",
  "  version: '1.0.0',",
  '};',
  '',
  'function greet(name) {',
  "  return 'Welcome, ' + name + '!';",
  '}',
  '',
  'console.log(greet(appConfig.name));',
].join('\n');

const READY_SCRIPT = [
  "document.addEventListener('DOMContentLoaded', () => {",
  "  const root = document.querySelector('#app');",
  "  if (root) root.dataset.ready = 'true';",
  '});',
].join('\n');

const SAMPLE_HTML = [
  '<!doctype html>',
  '<html lang="en">',
  '  <head>',
  '    <meta charset="utf-8" />',
  '    <title>ScriptMerge sample page</title>',
  `    <script src="${ANALYTICS_URL}"></script>`,
  '  </head>',
  '  <body>',
  '    <main id="app">',
  '      <h1>ScriptMerge sample</h1>',
  '    </main>',
  '    <script>',
  ...CONFIG_SCRIPT.split('\n').map((line) => `      ${line}`),
  '    </script>',
  '    <script>',
  ...READY_SCRIPT.split('\n').map((line) => `      ${line}`),
  '    </script>',
  '  </body>',
  '</html>',
  '',
].join('\n');

export const SAMPLE_FILE_NAME = 'sample-page.html';

export function createSampleWorkspace() {
  const fileId = 'sample-page';
  return {
    files: [
      {
        id: fileId,
        name: SAMPLE_FILE_NAME,
        size: byteLength(SAMPLE_HTML),
      },
    ],
    scripts: [
      {
        id: `${fileId}-0`,
        fileId,
        fileName: SAMPLE_FILE_NAME,
        src: ANALYTICS_URL,
        type: 'text/javascript',
        content: '',
        isExternal: true,
      },
      {
        id: `${fileId}-1`,
        fileId,
        fileName: SAMPLE_FILE_NAME,
        src: '',
        type: 'text/javascript',
        content: CONFIG_SCRIPT,
        isExternal: false,
      },
      {
        id: `${fileId}-2`,
        fileId,
        fileName: SAMPLE_FILE_NAME,
        src: '',
        type: 'text/javascript',
        content: READY_SCRIPT,
        isExternal: false,
      },
    ],
  };
}
