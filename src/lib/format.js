const encoder = new TextEncoder();

export function byteLength(text) {
  return encoder.encode(text || '').length;
}

export function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const k = 1024;
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(k)), units.length - 1);
  const value = bytes / Math.pow(k, i);
  return `${i === 0 || value >= 10 ? Math.round(value) : value.toFixed(1)} ${units[i]}`;
}

export function firstLine(text) {
  if (!text) return '';
  const line = text.split('\n').find((l) => l.trim().length > 0) || '';
  return line.trim();
}

export function slugify(value, fallback = 'preset') {
  const slug = String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || fallback;
}
