// In-app documentation content rendered by DocsPanel.
//
// Sections and blocks are plain data so the guide can grow without touching
// layout logic. Text fields may wrap inline code in `backticks`.

export const DOCS_SECTIONS = [
  {
    id: 'quick-start',
    label: 'Quick start',
    icon: 'rocket',
    eyebrow: 'Getting started',
    title: 'Quick start',
    intro:
      'ScriptMerge turns scattered `<script>` tags into one reviewable JavaScript bundle in four steps — entirely on your device.',
    blocks: [
      {
        type: 'steps',
        items: [
          {
            title: 'Add sources',
            body: 'Drop HTML, HTM or JS files onto the upload card, browse for them, or add ready-made helpers from the Library. Files are read one at a time in the order you add them.',
          },
          {
            title: 'Review extracted scripts',
            body: 'Step 2 lists every script tag in document order. Filter inline vs. external, expand a row to inspect the code and remove anything you do not want in the bundle.',
          },
          {
            title: 'Check the live preview',
            body: 'Step 3 Preview renders the merged bundle with syntax highlighting as you change scripts, library snippets or merge settings — before you build the final output.',
          },
          {
            title: 'Merge, validate & export',
            body: 'Click Merge scripts in Step 4 Output, run Validate to syntax-check with Acorn, then copy the bundle or download it as `.js` or `.zip`.',
          },
        ],
      },
      {
        type: 'note',
        title: 'Nothing merged yet?',
        body: 'Changing a merge or organization setting clears the previous bundle on purpose, so you always export code that matches the current configuration. Click Merge scripts again to rebuild.',
      },
    ],
  },
  {
    id: 'sources',
    label: 'Sources',
    icon: 'upload',
    eyebrow: 'Step 1 & 2',
    title: 'Sources & extraction',
    intro:
      'Every file is parsed locally in your browser. ScriptMerge never uploads, executes or fetches your code.',
    blocks: [
      {
        type: 'list',
        items: [
          {
            icon: 'file',
            title: 'HTML & HTM',
            body: 'Parsed with DOMParser. Every `<script>` tag is captured in document order, including inline code, external `src` references and the `type` attribute.',
          },
          {
            icon: 'code',
            title: 'JavaScript',
            body: 'A `.js` file becomes a single inline script, so standalone files can be merged alongside extracted HTML scripts.',
          },
          {
            icon: 'link',
            title: 'Inline vs. external',
            body: 'Inline scripts keep their code. External scripts keep only their `src` URL — remote files are never downloaded. The bundle adds a comment marker for external references.',
          },
          {
            icon: 'filter',
            title: 'Filter & inspect',
            body: 'Use All / Inline / External in Step 2 to focus the list. Counts update live, and expanding a row reveals the full source.',
          },
          {
            icon: 'trash',
            title: 'Remove & reset',
            body: 'Remove individual scripts with the remove button, remove an entire upload in Step 1, or use Reset all to clear the workspace and cancel in-flight reads.',
          },
          {
            icon: 'upload',
            title: 'Upload behaviour',
            body: 'Only `.html`, `.htm` and `.js` files are accepted. A progress bar tracks parsing, and unreadable or unsupported files show an inline error without stopping the rest of the batch.',
          },
        ],
      },
      {
        type: 'note',
        title: 'Preloaded sample',
        body: 'The workbench starts with `sample-page.html` — one external reference and two inline scripts. After clearing it, use Load sample scripts in Step 2 to bring it back.',
      },
    ],
  },
  {
    id: 'library',
    label: 'Library',
    icon: 'books',
    eyebrow: 'Ready-made helpers',
    title: 'Snippet library',
    intro:
      'The Library card contains small, dependency-free helpers you can add to the workspace as source scripts in one click.',
    blocks: [
      {
        type: 'list',
        items: [
          {
            icon: 'books',
            title: 'Adding snippets',
            body: 'Click Add on any library snippet. It creates a source file and script entry, appears in Step 2 with a `library` badge, and merges exactly like an uploaded JS file.',
          },
          {
            icon: 'filter',
            title: 'Categories',
            body: 'Filter the library by All, DOM, Utility, Network or Storage to find helpers quickly. The count pill shows how many snippets match the active filter.',
          },
          {
            icon: 'eye',
            title: 'Preview the source',
            body: 'Click Preview on a snippet to expand its highlighted source inline before adding it.',
          },
          {
            icon: 'shield',
            title: 'Built-in & local',
            body: 'All snippets ship with the app — no network fetch is needed. Removing a library script from Step 2 also removes its library source file.',
          },
        ],
      },
      {
        type: 'note',
        title: 'Included helpers',
        body: 'DOM ready, debounce, throttle, fetch JSON, async retry, safe storage, query params and clipboard helpers are included out of the box.',
      },
    ],
  },
  {
    id: 'preview',
    label: 'Preview',
    icon: 'eye',
    eyebrow: 'Step 3 · Live',
    title: 'Live preview',
    intro:
      'Preview shows the bundle that the current scripts and merge settings will produce, updating automatically as you work.',
    blocks: [
      {
        type: 'list',
        items: [
          {
            icon: 'eye',
            title: 'Always current',
            body: 'The preview is rebuilt from the scripts list, active merge settings and organization name/license whenever any of them change.',
          },
          {
            icon: 'code',
            title: 'Highlighted output',
            body: 'Keyword, string, comment, number and function tokens are highlighted with real spans, and the preview follows your editor preferences for font size, line numbers, tab width and wrapping.',
          },
          {
            icon: 'layers',
            title: 'Preview vs. Output',
            body: 'Preview is read-only and live. Click Merge scripts in Step 4 Output to create the exportable bundle with a fixed timestamp for validation, copying and downloads.',
          },
        ],
      },
      {
        type: 'note',
        title: 'Nothing is executed',
        body: 'Syntax highlighting is passive tokenization: the preview never runs your JavaScript, and validation only parses it with Acorn.',
      },
    ],
  },
  {
    id: 'merge',
    label: 'Merge',
    icon: 'layers',
    eyebrow: 'Bundle rules',
    title: 'Merge & bundle rules',
    intro:
      'Merge scripts builds a single file from the scripts listed in Step 2, applying every option under Settings → Merge.',
    blocks: [
      {
        type: 'table',
        columns: ['Header placeholder', 'What it inserts'],
        rows: [
          [
            { code: '{scriptCount}' },
            'Total scripts in the bundle (after deduplication)',
          ],
          [{ code: '{inlineCount}' }, 'Number of inline scripts'],
          [
            { code: '{externalCount}' },
            'Number of external script references',
          ],
          [
            { code: '{date}' },
            'ISO timestamp of when the bundle was generated',
          ],
          [{ code: '{org}' }, 'Organization name from Settings → Organization'],
        ],
      },
      {
        type: 'list',
        items: [
          {
            icon: 'sort',
            title: 'Script order',
            body: 'Upload order keeps the original sequence; File name sorts alphabetically; Size puts the largest scripts first (external references count by URL length).',
          },
          {
            icon: 'layers',
            title: 'Group by file',
            body: 'Keeps scripts that came from the same upload adjacent after sorting.',
          },
          {
            icon: 'check',
            title: 'Deduplicate scripts',
            body: 'Drops repeated inline code and repeated external URLs before building the bundle.',
          },
          {
            icon: 'comment',
            title: 'Source comments',
            body: 'Adds a marker with the file name (and external URL) before each script in the bundle.',
          },
          {
            icon: 'separator',
            title: 'Separator',
            body: 'Choose a blank line, a single new line or a visible divider between scripts.',
          },
          {
            icon: 'code',
            title: 'Output wrapper',
            body: 'Classic emits raw code; IIFE wraps the bundle in a strict-mode function expression; ESM appends `export {};` so the file is a valid module.',
          },
        ],
      },
      {
        type: 'note',
        title: 'Header & license',
        body: 'The bundle header can be disabled or rewritten with the placeholders above. A license header from Settings → Organization is added as a separate comment above every merged bundle.',
      },
    ],
  },
  {
    id: 'validate',
    label: 'Validate',
    icon: 'shield',
    eyebrow: 'Step 4 · Output',
    title: 'Validate, copy & export',
    intro:
      'Validate parses your JavaScript with Acorn — it checks syntax without ever executing a line.',
    blocks: [
      {
        type: 'list',
        items: [
          {
            icon: 'validate',
            title: 'What gets validated',
            body: 'If a merged bundle exists, Validate checks that bundle. Otherwise it joins the inline scripts from Step 2 and checks them.',
          },
          {
            icon: 'module',
            title: 'Module awareness',
            body: 'When Output wrapper is ESM, Validate parses as an ES module. Reports use Acorn’s line and column hints.',
          },
          {
            icon: 'info',
            title: 'Import / export hint',
            body: 'In Classic mode, `import`/`export` fails with a hint to switch Output wrapper to ESM.',
          },
          {
            icon: 'copy',
            title: 'Copy to clipboard',
            body: 'The copy icon in the bundle toolbar copies the full bundle and confirms with a check mark.',
          },
          {
            icon: 'download',
            title: 'Download .js',
            body: 'Saves the bundle as `merged-bundle.js`.',
          },
          {
            icon: 'archive',
            title: 'Download .zip',
            body: 'Packages `merged-bundle.js`, `manifest.json` (version, timestamp, script count) and `README.txt` into `script-merge-bundle.zip`.',
          },
        ],
      },
      {
        type: 'note',
        title: 'Validation is advisory',
        body: 'A syntax error is reported clearly but never locks the workspace. Fix the script or output wrapper and merge again.',
      },
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: 'sliders',
    eyebrow: 'Customize',
    title: 'Settings & customization',
    intro:
      'Open the gear icon to tune appearance, editor and merge behaviour, add organization branding or manage local data. Preferences are versioned, validated and saved automatically.',
    blocks: [
      {
        type: 'list',
        items: [
          {
            icon: 'palette',
            title: 'Appearance',
            body: 'Theme (Dark charcoal default, Light platinum or System), accent presets plus any custom hex, density, corner radius, text scale 90–115%, motion and contrast.',
          },
          {
            icon: 'terminal',
            title: 'Editor',
            body: 'Font size, tab width, line numbers and word wrap for the merged bundle viewer.',
          },
          {
            icon: 'layers',
            title: 'Merge',
            body: 'Defaults for the header template, separator, script order, output wrapper, grouping, deduplication and source comments.',
          },
          {
            icon: 'building',
            title: 'Organization',
            body: 'Optional name, license header and logo (PNG, SVG, JPEG or WebP, up to 256 KB). Stored on this device only; the name appears in the footer and bundle header.',
          },
          {
            icon: 'preset',
            title: 'Presets',
            body: 'Save the current appearance, editor, merge and organization setup as a named preset, apply it in one click, delete it or import/export preset JSON.',
          },
          {
            icon: 'download',
            title: 'Export & import settings',
            body: 'Download the full settings document as JSON or import it on another device. Invalid files are reported without changing your setup.',
          },
          {
            icon: 'trash',
            title: 'Reset',
            body: 'Restores every preference to its default value after confirmation. Saved presets are kept.',
          },
        ],
      },
      {
        type: 'note',
        title: 'Quick theme toggle',
        body: 'The moon / sun button in the header switches between light and dark themes without opening Settings.',
      },
    ],
  },
  {
    id: 'privacy',
    label: 'Privacy',
    icon: 'lock',
    eyebrow: 'Local-first',
    title: 'Privacy & security',
    intro:
      'ScriptMerge is local-first: there are no accounts, no telemetry and no network uploads.',
    blocks: [
      {
        type: 'list',
        items: [
          {
            icon: 'shield',
            title: 'Local processing',
            body: 'Files are read with the browser FileReader and HTML is parsed with DOMParser. Validation runs Acorn in the page; your code is never executed or sent to a server.',
          },
          {
            icon: 'database',
            title: 'Local storage',
            body: 'Settings, presets, onboarding state and any organization logo live in `localStorage` on this device. Clear local data removes them and reloads the app.',
          },
          {
            icon: 'lock',
            title: 'Content Security Policy',
            body: 'Production builds ship a strict CSP: scripts from self only, no inline scripts and no remote connections.',
          },
          {
            icon: 'devices',
            title: 'Desktop & mobile shells',
            body: 'The Electron build serves the renderer over a privileged `app://` protocol with contextIsolation, sandbox and no Node.js integration. The Android build wraps the same local web bundle with Capacitor.',
          },
        ],
      },
      {
        type: 'note',
        title: 'Your files stay yours',
        body: 'Nothing leaves the device — not the sources, not the extracted scripts and not the merged bundle.',
      },
    ],
  },
  {
    id: 'faq',
    label: 'FAQ',
    icon: 'question',
    eyebrow: 'Help',
    title: 'FAQ',
    intro: 'Quick answers for common questions.',
    blocks: [
      {
        type: 'faq',
        items: [
          {
            question: 'Why did my merged bundle disappear?',
            answer:
              'Changing merge or organization settings invalidates the old bundle. Click Merge scripts again to rebuild it with the new settings.',
          },
          {
            question: 'Why is an external script empty?',
            answer:
              'Only the src reference is kept — remote files are never fetched. The bundle adds a comment marker showing the URL.',
          },
          {
            question: 'How is Preview different from Output?',
            answer:
              'Preview is generated live from your current scripts and merge settings with syntax highlighting. Output is built when you click Merge scripts, giving you a fixed bundle for validation, copy and downloads.',
          },
          {
            question: 'Where do library snippets come from?',
            answer:
              'They are built into the app and work offline. Clicking Add inserts the snippet as a source script in your workspace; nothing is fetched from the network.',
          },
          {
            question: 'How do I validate ES module syntax?',
            answer:
              'Set Settings → Merge → Output wrapper to ESM, then click Validate.',
          },
          {
            question: 'How do I replay the welcome tour?',
            answer:
              'Use Replay welcome tour at the bottom of this guide. Clearing local data in Settings → Privacy also resets it.',
          },
          {
            question: 'Does ScriptMerge work offline?',
            answer:
              'Yes. It is a static web app with no network calls, and the desktop and Android builds bundle the same assets locally.',
          },
          {
            question: 'Is it keyboard and screen-reader friendly?',
            answer:
              'Dialogs trap focus, close with Escape and label their controls. Appearance settings add high-contrast and reduced-motion modes.',
          },
        ],
      },
    ],
  },
];

export const DOCS_DEFAULT_SECTION = DOCS_SECTIONS[0].id;
