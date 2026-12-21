// Versioned preference schema, defaults, migrations and persistence.
//
// The same storage key and shape are read by the first-paint boot script in
// index.html, so keep the top-level structure ({ appearance: {...} }) stable.

export const PREFERENCES_VERSION = 1;
export const STORAGE_KEY = 'sm-preferences-v1';
export const LEGACY_THEME_KEY = 'sm-theme';
export const LEGACY_STORE_KEY = 'scriptmerge_preferences';

export const ACCENT_PRESETS = [
  { id: 'indigo', label: 'Indigo' },
  { id: 'violet', label: 'Violet' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'amber', label: 'Amber' },
  { id: 'rose', label: 'Rose' },
  { id: 'cyan', label: 'Cyan' },
];

export const DEFAULT_PREFERENCES = {
  version: PREFERENCES_VERSION,
  appearance: {
    theme: 'system', // 'light' | 'dark' | 'system'
    accent: 'indigo', // preset id or '#rrggbb'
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
  privacy: {
    telemetry: false,
    retentionDays: 30,
  },
  ui: {
    language: 'en',
  },
};

const isObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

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
    const { theme, fontSize, ...rest } = stored;
    stored = {
      appearance: {
        ...(theme ? { theme } : {}),
        ...(fontSize ? { fontScale: fontSize === 'large' ? 108 : 100 } : {}),
      },
      editor: fontSize ? { fontSize } : {},
      ...rest,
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
    const stored = raw
      ? JSON.parse(raw)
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
