// Upload parsing, extraction and script helpers shared across the app.
import { createId } from './id';

export function createFileEntry(file, id = createId()) {
  return { id, name: file.name, size: file.size };
}

export function readFileText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(String(reader.result ?? '')));
    reader.addEventListener('error', () => reject(new Error('read failed')));
    reader.readAsText(file);
  });
}

export function isJavaScriptFile(fileName) {
  return /\.m?js$/i.test(String(fileName ?? ''));
}

// Extract scripts from one uploaded file. Plain JS files become one script;
// HTML files contribute every <script> tag in document order.
export function extractScripts(content, fileName, fileId = createId()) {
  const name = String(fileName ?? 'unknown');
  const text = String(content ?? '');

  if (isJavaScriptFile(name)) {
    return [
      {
        id: `${fileId}-0`,
        fileId,
        fileName: name,
        src: '',
        type: 'text/javascript',
        content: text,
        isExternal: false,
      },
    ];
  }

  const doc = new DOMParser().parseFromString(text, 'text/html');
  return Array.from(doc.querySelectorAll('script')).map((script, index) => {
    const src = script.getAttribute('src') || '';
    return {
      id: `${fileId}-${index}`,
      fileId,
      fileName: name,
      src,
      type: script.getAttribute('type') || 'text/javascript',
      content: script.textContent ?? '',
      isExternal: !!src,
    };
  });
}

export function scriptSource(script) {
  if (!script) return '';
  return script.isExternal
    ? String(script.src ?? '')
    : String(script.content ?? '');
}

export function countScripts(scripts = []) {
  const list = Array.isArray(scripts) ? scripts : [];
  const external = list.filter((script) => script?.isExternal).length;
  return { total: list.length, inline: list.length - external, external };
}

export function filterScripts(scripts = [], filter = 'all') {
  const list = Array.isArray(scripts) ? scripts : [];
  if (filter === 'inline') return list.filter((script) => !script.isExternal);
  if (filter === 'external') return list.filter((script) => script.isExternal);
  return [...list];
}

export function joinInlineScripts(scripts = [], separator = '\n') {
  return (Array.isArray(scripts) ? scripts : [])
    .filter((script) => !script?.isExternal)
    .map((script) => String(script?.content ?? ''))
    .join(separator);
}

export function withScriptCounts(files = [], scripts = []) {
  const counts = new Map();
  (Array.isArray(scripts) ? scripts : []).forEach((script) => {
    if (!script?.fileId) return;
    counts.set(script.fileId, (counts.get(script.fileId) || 0) + 1);
  });
  return (Array.isArray(files) ? files : []).map((file) => ({
    ...file,
    scriptCount: counts.get(file.id) || 0,
  }));
}
