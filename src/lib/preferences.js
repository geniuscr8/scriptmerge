// Versioned preference schema, defaults, migrations and persistence.
//
// The same storage key and shape are read by the first-paint boot script in
// public/theme-init.js, so keep the top-level structure ({ appearance: {...} })
// and the valid value sets in sync.

export const PREFERENCES_VERSION = 3;
export const STORAGE_KEY = 'sm-preferences-v1';
export const LEGACY_THEME_KEY = 'sm-theme';
export const LEGACY_STORE_KEY = 'scriptmerge_preferences';

export const DEFAULT_ACCENT = 'green';

// Brand palette: deep rich green primary, electric deep blue secondary.
export const ACCENT_PRESETS = [
  { id: 'green', label: 'Green' },
  { id: 'deepblue', label: 'Deep blue' },
  { id: 'bronze', label: 'Antique bronze' },
  { id: 'royal', label: 'Royal blue' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'rose', label: 'Rose' },
];

const ACCENT_IDS = new Set(ACCENT_PRESETS.map((preset) => preset.id));
const HEX_ACCENT = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

// Retired accent ids that map onto the current brand palette.
const LEGACY_ACCENTS = {
  gold: 'green',
  indigo: 'green',
  violet: 'deepblue',
  amber: 'green',
  cyan: 'royal',
};

const THEMES = new Set(['light', 'dark', 'system']);
const DENSITIES = new Set(['comfortable', 'compact']);
const RADII = new Set(['sharp', 'default', 'round']);
const MOTIONS = new Set(['full', 'reduced', 'off']);
const CONTRASTS = new Set(['normal', 'high']);
const FONT_SIZES = new Set(['small', 'medium', 'large']);
const TAB_WIDTHS = new Set([2, 4, 8]);
const SORT_MODES = new Set(['order', 'file', 'size']);
const WRAPPERS = new Set(['classic', 'iife', 'esm']);

export const DEFAULT_PREFERENCES = {
  version: PREFERENCES_VERSION,
  appearance: {
    theme: 'dark', // 'light' | 'dark' | 'system' — charcoal deep black default
    accent: DEFAULT_ACCENT, // preset id or '#rrggbb'
    density: 'comfortable', // 'comfortable' | 'compact'
    radius: 'default', // 'sharp' | 'default' | 'round'
    fontScale: 100, // percent, 90–115
    motion: 'full', // 'full' | 'reduced' | 'off'
    contrast: 'normal', // 'normal' | 'high'
  },
  editor: {
    fontSize: 'medium', // 'small' | 'medium' | 'large'
    tabWidth: 2,
    lineNumbers: true,
    wordWrap: false,
  },
  merge: {
    addHeader: true,
    headerTemplate:
      '/* =====================================================\n' +
      ' * ScriptMerge consolidated bundle\n' +
      ' * Scripts: {scriptCount} ({inlineCount} inline, {externalCount} external)\n' +
      ' * Generated: {date}\n' +
      ' * ===================================================== */',
    separator: '\n\n',
    sortScripts: 'order', // 'order' | 'file' | 'size'
    groupByFile: true,
    deduplicateScripts: false,
    preserveComments: true,
    outputWrapper: 'classic', // 'classic' | 'iife' | 'esm'
  },
  org: {
    name: '',
    license: '',
    logo: '',
  },
};

const isObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

export function isValidAccent(value) {
  return (
    typeof value === 'string' &&
    (ACCENT_IDS.has(value) || HEX_ACCENT.test(value))
  );
}

// Map retired preset ids and reject anything that is not a preset or hex color.
export function normalizeAccent(value) {
  if (typeof value !== 'string') return DEFAULT_ACCENT;
  const mapped = Object.hasOwn(LEGACY_ACCENTS, value)
    ? LEGACY_ACCENTS[value]
    : value;
  return ACCENT_IDS.has(mapped) || HEX_ACCENT.test(mapped)
    ? mapped
    : DEFAULT_ACCENT;
}

function clampFontScale(value) {
  if (typeof value !== 'number' || !Number.isFinite(value)) return 100;
  return Math.min(115, Math.max(90, Math.round(value)));
}

// Normalize the appearance section, falling back to defaults for bad values.
export function normalizeAppearance(appearance) {
  const source = isObject(appearance) ? appearance : {};
  const base = DEFAULT_PREFERENCES.appearance;
  return {
    theme: THEMES.has(source.theme) ? source.theme : base.theme,
    accent: normalizeAccent(source.accent),
    density: DENSITIES.has(source.density) ? source.density : base.density,
    radius: RADII.has(source.radius) ? source.radius : base.radius,
    fontScale:
      source.fontScale === undefined
        ? base.fontScale
        : clampFontScale(source.fontScale),
    motion: MOTIONS.has(source.motion) ? source.motion : base.motion,
    contrast: CONTRASTS.has(source.contrast) ? source.contrast : base.contrast,
  };
}

// Deep-merge a stored value over the defaults, ignoring unknown keys.
function mergeWithDefaults(defaults, stored) {
  if (!isObject(stored)) return structuredClone(defaults);
  const merged = structuredClone(defaults);
  for (const key of Object.keys(defaults)) {
    if (!(key in stored)) continue;
    const defaultValue = defaults[key];
    const storedValue = stored[key];
    if (isObject(defaultValue)) {
      merged[key] = mergeWithDefaults(defaultValue, storedValue);
    } else if (typeof storedValue === typeof defaultValue) {
      merged[key] = storedValue;
    }
  }
  return merged;
}

// Migrate any previously stored shape to the current schema.
export function migratePreferences(raw, { legacyTheme } = {}) {
  let stored = raw;

  // v0: the old flat zustand scaffold ({ theme, fontSize, ... }) or sm-theme.
  if (isObject(stored) && !('version' in stored)) {
    const { theme, fontSize, appearance, editor, ...rest } = stored;
    stored = {
      ...rest,
      appearance: {
        ...(isObject(appearance) ? appearance : {}),
        ...(theme ? { theme } : {}),
        ...(fontSize ? { fontScale: fontSize === 'large' ? 108 : 100 } : {}),
      },
      editor: {
        ...(isObject(editor) ? editor : {}),
        ...(fontSize ? { fontSize } : {}),
      },
    };
  }

  if (legacyTheme && (!stored || !stored.appearance?.theme)) {
    const base = isObject(stored) ? stored : {};
    stored = {
      ...base,
      appearance: {
        ...(isObject(base.appearance) ? base.appearance : {}),
        theme: legacyTheme,
      },
    };
  }

  const merged = mergeWithDefaults(DEFAULT_PREFERENCES, stored);
  merged.version = PREFERENCES_VERSION;

  // Normalize and validate every enum-like field so bad imported or stored
  // values can never leave the UI or merge pipeline in an invalid state.
  merged.appearance = normalizeAppearance(merged.appearance);
  if (!FONT_SIZES.has(merged.editor.fontSize)) {
    merged.editor.fontSize = DEFAULT_PREFERENCES.editor.fontSize;
  }
  if (!TAB_WIDTHS.has(merged.editor.tabWidth)) {
    merged.editor.tabWidth = DEFAULT_PREFERENCES.editor.tabWidth;
  }
  if (!SORT_MODES.has(merged.merge.sortScripts)) {
    merged.merge.sortScripts = DEFAULT_PREFERENCES.merge.sortScripts;
  }
  if (!WRAPPERS.has(merged.merge.outputWrapper)) {
    merged.merge.outputWrapper = DEFAULT_PREFERENCES.merge.outputWrapper;
  }
  if (typeof merged.merge.separator !== 'string') {
    merged.merge.separator = DEFAULT_PREFERENCES.merge.separator;
  }

  return merged;
}

export function loadPreferences() {
  if (typeof window === 'undefined') return structuredClone(DEFAULT_PREFERENCES);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const legacyTheme =
      window.localStorage.getItem(LEGACY_THEME_KEY) || undefined;
    // The old store was never mounted, but migrate it if it is there.
    const legacyStore = window.localStorage.getItem(LEGACY_STORE_KEY);
    const parsedRaw = raw ? JSON.parse(raw) : null;
    const stored = isObject(parsedRaw)
      ? parsedRaw
      : legacyStore
        ? JSON.parse(legacyStore)
        : null;
    return migratePreferences(stored, { legacyTheme });
  } catch {
    return structuredClone(DEFAULT_PREFERENCES);
  }
}

export function savePreferences(preferences) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    // Keep the legacy key in sync so the old boot script never flashes.
    window.localStorage.setItem(LEGACY_THEME_KEY, preferences.appearance.theme);
  } catch {
    /* storage unavailable */
  }
}

// Validate an imported settings/preset file.
export function parsePreferencesFile(text) {
  const data = JSON.parse(text);
  if (!isObject(data)) throw new Error('The file does not contain a settings object.');
  const source = isObject(data.preferences) ? data.preferences : data;
  return migratePreferences(source);
}
