// Built-in snippet library: small, dependency-free helpers that can be added
// to the workspace as source scripts and merged like any uploaded file.
import { byteLength } from './format';
import { createId } from './id';

export const LIBRARY_CATEGORIES = ['All', 'DOM', 'Utility', 'Network', 'Storage'];

export const LIBRARY_SNIPPETS = [
  {
    id: 'dom-ready',
    title: 'DOM ready helper',
    description: 'Run a callback once the document has finished parsing.',
    fileName: 'dom-ready.js',
    category: 'DOM',
    icon: 'code',
    code: [
      '// Run code once the DOM is parsed, even if the script loads late.',
      'function onDomReady(callback) {',
      "  if (document.readyState === 'loading') {",
      "    document.addEventListener('DOMContentLoaded', callback, { once: true });",
      '  } else {',
      '    callback();',
      '  }',
      '}',
      '',
      'onDomReady(() => {',
      "  document.documentElement.dataset.ready = 'true';",
      '});',
    ].join('\n'),
  },
  {
    id: 'debounce',
    title: 'Debounce utility',
    description: 'Delay a function until calls have stopped for a moment.',
    fileName: 'debounce.js',
    category: 'Utility',
    icon: 'bolt',
    code: [
      'function debounce(fn, wait = 250) {',
      '  let timer;',
      '  return (...args) => {',
      '    clearTimeout(timer);',
      '    timer = setTimeout(() => fn(...args), wait);',
      '  };',
      '}',
    ].join('\n'),
  },
  {
    id: 'throttle',
    title: 'Throttle utility',
    description: 'Limit how often a function can run per time window.',
    fileName: 'throttle.js',
    category: 'Utility',
    icon: 'bolt',
    code: [
      'function throttle(fn, limit = 200) {',
      '  let last = 0;',
      '  return (...args) => {',
      '    const now = Date.now();',
      '    if (now - last >= limit) {',
      '      last = now;',
      '      fn(...args);',
      '    }',
      '  };',
      '}',
    ].join('\n'),
  },
  {
    id: 'fetch-json',
    title: 'Fetch JSON helper',
    description: 'Fetch JSON with an Accept header and clear error reporting.',
    fileName: 'fetch-json.js',
    category: 'Network',
    icon: 'link',
    code: [
      'async function fetchJson(url, options = {}) {',
      '  const response = await fetch(url, {',
      '    ...options,',
      '    headers: {',
      "      Accept: 'application/json',",
      '      ...options.headers,',
      '    },',
      '  });',
      '  if (!response.ok) {',
      '    throw new Error(`Request failed with status ${response.status}`);',
      '  }',
      '  return response.json();',
      '}',
    ].join('\n'),
  },
  {
    id: 'retry',
    title: 'Async retry helper',
    description: 'Retry a promise-returning task with linear backoff.',
    fileName: 'retry.js',
    category: 'Network',
    icon: 'link',
    code: [
      'async function retry(task, attempts = 3, delay = 500) {',
      '  let lastError;',
      '  for (let attempt = 1; attempt <= attempts; attempt += 1) {',
      '    try {',
      '      return await task();',
      '    } catch (error) {',
      '      lastError = error;',
      '      if (attempt < attempts) {',
      '        await new Promise((resolve) => setTimeout(resolve, delay * attempt));',
      '      }',
      '    }',
      '  }',
      '  throw lastError;',
      '}',
    ].join('\n'),
  },
  {
    id: 'safe-storage',
    title: 'Safe storage helpers',
    description: 'JSON-aware localStorage access that never throws.',
    fileName: 'safe-storage.js',
    category: 'Storage',
    icon: 'database',
    code: [
      'const safeStorage = {',
      '  get(key, fallback = null) {',
      '    try {',
      '      const value = localStorage.getItem(key);',
      '      return value === null ? fallback : JSON.parse(value);',
      '    } catch {',
      '      return fallback;',
      '    }',
      '  },',
      '  set(key, value) {',
      '    try {',
      '      localStorage.setItem(key, JSON.stringify(value));',
      '      return true;',
      '    } catch {',
      '      return false;',
      '    }',
      '  },',
      '};',
    ].join('\n'),
  },
  {
    id: 'query-params',
    title: 'Query params helper',
    description: 'Read the current URL query string as a plain object.',
    fileName: 'query-params.js',
    category: 'DOM',
    icon: 'code',
    code: [
      'function queryParams(search = window.location.search) {',
      '  return Object.fromEntries(new URLSearchParams(search).entries());',
      '}',
    ].join('\n'),
  },
  {
    id: 'copy-clipboard',
    title: 'Clipboard helper',
    description: 'Copy text to the clipboard and resolve a boolean result.',
    fileName: 'copy-clipboard.js',
    category: 'DOM',
    icon: 'clipboard',
    code: [
      'async function copyToClipboard(text) {',
      '  try {',
      '    await navigator.clipboard.writeText(text);',
      '    return true;',
      '  } catch {',
      '    return false;',
      '  }',
      '}',
    ].join('\n'),
  },
];

export function findLibrarySnippet(id) {
  return LIBRARY_SNIPPETS.find((snippet) => snippet.id === id) || null;
}

export function filterLibrarySnippets(category = 'All') {
  if (!category || category === 'All') return [...LIBRARY_SNIPPETS];
  return LIBRARY_SNIPPETS.filter((snippet) => snippet.category === category);
}

export function createLibraryFileEntry(snippet, id = createId()) {
  return {
    id,
    name: snippet.fileName,
    size: byteLength(snippet.code),
    source: 'library',
    snippetId: snippet.id,
  };
}

export function createLibraryScript(snippet, fileId = createId()) {
  return {
    id: `${fileId}-0`,
    fileId,
    fileName: snippet.fileName,
    src: '',
    type: 'text/javascript',
    content: snippet.code,
    isExternal: false,
    source: 'library',
    snippetId: snippet.id,
  };
}
