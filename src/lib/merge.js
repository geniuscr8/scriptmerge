// Builds the merged bundle from extracted scripts and merge preferences.
import { countScripts } from './scripts';

// Largest first; external references count by URL length.
const sizeOf = (script) =>
  script.isExternal
    ? String(script.src || '').length
    : String(script.content || '').length;

function sortScripts(list, mode) {
  if (mode === 'file') {
    return list.toSorted(
      (a, b) =>
        String(a.fileName || '').localeCompare(String(b.fileName || '')) ||
        String(a.id || '').localeCompare(String(b.id || '')),
    );
  }
  if (mode === 'size') {
    return list.toSorted((a, b) => sizeOf(b) - sizeOf(a));
  }
  return list;
}

function groupByFile(list) {
  const order = [];
  const groups = new Map();
  list.forEach((script) => {
    if (!groups.has(script.fileName)) {
      groups.set(script.fileName, []);
      order.push(script.fileName);
    }
    groups.get(script.fileName).push(script);
  });
  return order.flatMap((name) => groups.get(name));
}

function dedupe(list) {
  const seen = new Set();
  return list.filter((script) => {
    const key = script.isExternal
      ? `external:${String(script.src || '').trim()}`
      : `inline:${String(script.content || '').trim()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function renderTemplate(template, values) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  );
}

export function buildBundle({ scripts = [], settings = {}, org } = {}) {
  let list = [...scripts];
  if (settings.deduplicateScripts) list = dedupe(list);
  list = sortScripts(list, settings.sortScripts);
  if (settings.groupByFile) list = groupByFile(list);

  const {
    total: scriptCount,
    inline: inlineCount,
    external: externalCount,
  } = countScripts(list);
  const values = {
    scriptCount,
    inlineCount,
    externalCount,
    date: new Date().toISOString(),
    org: org?.name || '',
  };

  const headerLines = [];
  const headerTemplate =
    typeof settings.headerTemplate === 'string' ? settings.headerTemplate : '';
  if (settings.addHeader && headerTemplate.trim()) {
    headerLines.push(renderTemplate(headerTemplate, values));
  }
  const license =
    typeof org?.license === 'string' ? org.license.trim() : '';
  if (license) {
    headerLines.push(`/* ${license} */`);
  }
  const header = headerLines.join('\n');

  const blocks = list.map((script) => {
    const lines = [];
    const fileName = script.fileName || 'unknown';
    const src = typeof script.src === 'string' ? script.src : '';
    if (settings.preserveComments) {
      lines.push(`/* --- ${fileName}${src ? ` → ${src}` : ''} --- */`);
    }
    lines.push(
      script.isExternal
        ? `// external script reference: ${src}`
        : typeof script.content === 'string'
          ? script.content
          : '',
    );
    return lines.join('\n');
  });

  const separator =
    typeof settings.separator === 'string' ? settings.separator : '\n\n';
  const body = blocks.join(separator);

  let bundle;
  if (settings.outputWrapper === 'iife') {
    bundle = `(function () {\n'use strict';\n\n${body}\n})();\n`;
  } else if (settings.outputWrapper === 'esm') {
    // Explicit module marker: keeps top-level declarations scoped to the module
    // and makes the output valid ES module syntax for downstream tooling.
    bundle = `${body}\nexport {};\n`;
  } else {
    bundle = `${body}\n`;
  }

  return header ? `${header}\n\n${bundle}` : bundle;
}
