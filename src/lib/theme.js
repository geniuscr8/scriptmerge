// Appearance engine: maps preferences to <html> data attributes and CSS vars.
// CSS owns the palette for named accents; custom hex accents are derived here.

import { normalizeAppearance } from './preferences';

const DARK_QUERY = '(prefers-color-scheme: dark)';
const INK_ON_LIGHT = '#0e1116';
const INK_ON_DARK = '#ffffff';
const CANVAS = { light: '#f6f7f9', dark: '#07080a' };
const HEX_ACCENT = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

export function resolveTheme(theme) {
  if (theme === 'light' || theme === 'dark') return theme;
  if (typeof window === 'undefined' || !window.matchMedia) return 'dark';
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

function relativeLuminance(hex) {
  let value = hex.replace('#', '');
  if (value.length === 3) {
    value = value
      .split('')
      .map((char) => char + char)
      .join('');
  }
  const channels = [0, 2, 4].map((offset) => {
    const channel = parseInt(value.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

const CUSTOM_ACCENT_VARS = [
  '--accent',
  '--accent-strong',
  '--accent-ink',
  '--accent-soft',
  '--accent-border',
];

function setCustomAccent(root, hex, theme) {
  const ink = relativeLuminance(hex) > 0.5 ? INK_ON_LIGHT : INK_ON_DARK;
  const softMix = theme === 'dark' ? 14 : 10;
  const borderMix = theme === 'dark' ? 32 : 28;
  const strongMix =
    theme === 'dark'
      ? `color-mix(in srgb, ${hex} 70%, white)`
      : `color-mix(in srgb, ${hex} 85%, black)`;
  root.style.setProperty('--accent', hex);
  root.style.setProperty('--accent-strong', strongMix);
  root.style.setProperty('--accent-ink', ink);
  root.style.setProperty('--accent-soft', `color-mix(in srgb, ${hex} ${softMix}%, transparent)`);
  root.style.setProperty('--accent-border', `color-mix(in srgb, ${hex} ${borderMix}%, transparent)`);
}

function clearCustomAccent(root) {
  CUSTOM_ACCENT_VARS.forEach((name) => root.style.removeProperty(name));
}

let currentPreferences = null;
let systemListenerBound = false;

export function applyAppearance(preferences) {
  if (typeof document === 'undefined') return;
  const appearance = normalizeAppearance(preferences?.appearance);
  currentPreferences = { ...preferences, appearance };
  const root = document.documentElement;
  const theme = resolveTheme(appearance.theme);
  const isCustomAccent = HEX_ACCENT.test(appearance.accent);

  root.dataset.theme = theme;
  root.dataset.accent = isCustomAccent ? 'custom' : appearance.accent;
  root.dataset.density = appearance.density;
  root.dataset.radius = appearance.radius;
  root.dataset.motion = appearance.motion;
  root.dataset.contrast = appearance.contrast;
  root.style.setProperty('--font-scale', String(appearance.fontScale / 100));

  if (isCustomAccent) {
    setCustomAccent(root, appearance.accent, theme);
  } else {
    clearCustomAccent(root);
  }

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute('content', CANVAS[theme]);
}

// Apply now and keep "system" theme in sync with the OS.
export function initAppearance(preferences) {
  applyAppearance(preferences);
  if (
    !systemListenerBound &&
    typeof window !== 'undefined' &&
    window.matchMedia
  ) {
    systemListenerBound = true;
    window.matchMedia(DARK_QUERY).addEventListener('change', () => {
      if (currentPreferences?.appearance.theme === 'system') {
        applyAppearance(currentPreferences);
      }
    });
  }
}
