// Copy text to the clipboard with a fallback for browsers without the async API.
export async function copyText(text) {
  const value = String(text ?? '');

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      /* fall through to the legacy path */
    }
  }

  if (typeof document === 'undefined') return false;

  const area = document.createElement('textarea');
  area.value = value;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);

  if (typeof area.select === 'function') area.select();
  const ok =
    typeof document.execCommand === 'function'
      ? document.execCommand('copy')
      : false;
  area.remove();
  return Boolean(ok);
}
