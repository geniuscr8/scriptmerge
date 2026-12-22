// Apply appearance preferences before first paint to avoid a theme flash.
// Mirrors src/lib/preferences.js + src/lib/theme.js; keep defaults, value sets
// and the storage keys in sync. Loaded as a classic script from <head>.
(function () {
  var DEFAULTS = {
    theme: 'dark',
    accent: 'green',
    density: 'comfortable',
    radius: 'default',
    motion: 'full',
    contrast: 'normal',
    fontScale: 100,
  };
  var THEMES = { light: 1, dark: 1, system: 1 };
  var DENSITIES = { comfortable: 1, compact: 1 };
  var RADII = { sharp: 1, default: 1, round: 1 };
  var MOTIONS = { full: 1, reduced: 1, off: 1 };
  var CONTRASTS = { normal: 1, high: 1 };
  var NAMED_ACCENTS = {
    green: 1,
    deepblue: 1,
    bronze: 1,
    royal: 1,
    emerald: 1,
    rose: 1,
  };
  // Retired accent ids mapped onto the current palette (keep in sync with
  // src/lib/preferences.js).
  var LEGACY_ACCENTS = {
    gold: 'green',
    indigo: 'green',
    violet: 'deepblue',
    amber: 'green',
    cyan: 'royal',
  };
  var HEX_ACCENT = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
  var hasOwn = Object.prototype.hasOwnProperty;

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function pick(value, allowed, fallback) {
    return hasOwn.call(allowed, value) ? value : fallback;
  }

  function normalizeAccent(value) {
    if (typeof value !== 'string') return DEFAULTS.accent;
    var mapped = hasOwn.call(LEGACY_ACCENTS, value)
      ? LEGACY_ACCENTS[value]
      : value;
    return hasOwn.call(NAMED_ACCENTS, mapped) || HEX_ACCENT.test(mapped)
      ? mapped
      : DEFAULTS.accent;
  }

  function clampFontScale(value) {
    if (typeof value !== 'number' || !isFinite(value)) return 100;
    return Math.min(115, Math.max(90, Math.round(value)));
  }

  function relativeLuminance(hex) {
    var value = hex.replace('#', '');
    if (value.length === 3) {
      value =
        value.charAt(0) +
        value.charAt(0) +
        value.charAt(1) +
        value.charAt(1) +
        value.charAt(2) +
        value.charAt(2);
    }
    var channels = [0, 2, 4].map(function (offset) {
      var channel = parseInt(value.slice(offset, offset + 2), 16) / 255;
      return channel <= 0.03928
        ? channel / 12.92
        : Math.pow((channel + 0.055) / 1.055, 2.4);
    });
    return (
      0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
    );
  }

  var storedAppearance = {};
  var legacyFlat = {};
  var legacyTheme;
  try {
    var raw = localStorage.getItem('sm-preferences-v1');
    var stored = raw ? JSON.parse(raw) : null;
    if (!stored) {
      var legacyStore = localStorage.getItem('scriptmerge_preferences');
      if (legacyStore) stored = JSON.parse(legacyStore);
    }
    if (isObject(stored)) {
      if (isObject(stored.appearance)) {
        storedAppearance = stored.appearance;
      } else {
        legacyFlat = stored;
      }
    }
    var storedTheme = localStorage.getItem('sm-theme');
    if (storedTheme === 'light' || storedTheme === 'dark') {
      legacyTheme = storedTheme;
    }
  } catch {
    /* storage unavailable or corrupt: use defaults */
  }

  var theme = pick(storedAppearance.theme, THEMES, null);
  if (!theme) theme = pick(legacyFlat.theme, THEMES, null);
  if (!theme) theme = legacyTheme || DEFAULTS.theme;

  var accent = normalizeAccent(storedAppearance.accent);
  var density = pick(storedAppearance.density, DENSITIES, DEFAULTS.density);
  var radius = pick(storedAppearance.radius, RADII, DEFAULTS.radius);
  var motion = pick(storedAppearance.motion, MOTIONS, DEFAULTS.motion);
  var contrast = pick(storedAppearance.contrast, CONTRASTS, DEFAULTS.contrast);
  var fontScale =
    storedAppearance.fontScale !== undefined
      ? clampFontScale(storedAppearance.fontScale)
      : legacyFlat.fontSize === 'large'
        ? 108
        : 100;

  var root = document.documentElement;
  var prefersDark = false;
  try {
    prefersDark =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    /* matchMedia unavailable: default to light */
  }
  var dark = theme === 'dark' || (theme === 'system' && prefersDark);

  root.dataset.theme = dark ? 'dark' : 'light';
  root.dataset.density = density;
  root.dataset.radius = radius;
  root.dataset.motion = motion;
  root.dataset.contrast = contrast;
  root.style.setProperty('--font-scale', String(fontScale / 100));

  if (HEX_ACCENT.test(accent)) {
    root.dataset.accent = 'custom';
    var ink = relativeLuminance(accent) > 0.5 ? '#0e1116' : '#ffffff';
    var softMix = dark ? 14 : 10;
    var borderMix = dark ? 32 : 28;
    var strong = dark
      ? 'color-mix(in srgb, ' + accent + ' 70%, white)'
      : 'color-mix(in srgb, ' + accent + ' 85%, black)';
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-strong', strong);
    root.style.setProperty('--accent-ink', ink);
    root.style.setProperty(
      '--accent-soft',
      'color-mix(in srgb, ' + accent + ' ' + softMix + '%, transparent)',
    );
    root.style.setProperty(
      '--accent-border',
      'color-mix(in srgb, ' + accent + ' ' + borderMix + '%, transparent)',
    );
  } else {
    root.dataset.accent = accent;
  }

  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#07080a' : '#f6f7f9');
})();
