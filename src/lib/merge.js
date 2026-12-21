// Builds the merged bundle from extracted scripts and merge preferences.

function sortScripts(list, mode) {
  if (mode === 'file') {
    return [...list].sort(
      (a, b) =>
        a.fileName.localeCompare(b.fileName) || a.id.localeCompare(b.id),
    );
  }
  if (mode === 'size') {
    // Largest first; external references count by URL length.
    const sizeOf = (script) =>
      script.isExternal ? script.src.length : script.content.length;
    return [...list].sort((a, b) => sizeOf(b) - sizeOf(a));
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
      ? `external:${script.src}`
      : `inline:${script.content.trim()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function renderTemplate(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    key in values ? String(values[key]) : match,
  );
}

export function buildBundle({ scripts, settings, org }) {
  let list = [...scripts];
  if (settings.deduplicateScripts) list = dedupe(list);
  list = sortScripts(list, settings.sortScripts);
  if (settings.groupByFile) list = groupByFile(list);

  const externalCount = list.filter((script) => script.isExternal).length;
  const inlineCount = list.length - externalCount;
  const values = {
    scriptCount: list.length,
    inlineCount,
    externalCount,
    date: new Date().toISOString(),
    org: org?.name || '',
  };

  const headerLines = [];
  if (settings.addHeader && settings.headerTemplate.trim()) {
    headerLines.push(renderTemplate(settings.headerTemplate, values));
  }
  if (org?.license?.trim()) {
    headerLines.push(`/* ${org.license.trim()} */`);
  }
  const header = headerLines.join('\n');

  const blocks = list.map((script) => {
    const lines = [];
    if (settings.preserveComments) {
      lines.push(
        `/* --- ${script.fileName}${
          script.src ? ` → ${script.src}` : ''
        } --- */`,
      );
    }
    lines.push(
      script.isExternal
        ? `// external script reference: ${script.src}`
        : script.content,
    );
    return lines.join('\n');
  });

  const separator =
    typeof settings.separator === 'string' ? settings.separator : '\n\n';
  const body = blocks.join(separator);

  let bundle;
  if (settings.outputWrapper === 'iife') {
    bundle = `(function () {\n'use strict';\n\n${body}\n})();\n`;
  } else {
    bundle = `${body}\n`;
  }

  return header ? `${header}\n\n${bundle}` : bundle;
}
