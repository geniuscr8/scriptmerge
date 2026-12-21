// Named presets ("profiles") bundle appearance, editor, merge and org settings.
// They can be exported/imported as JSON so an organization can share them.
import { migratePreferences } from './preferences';

export const PRESETS_KEY = 'sm-presets-v1';
export const PRESET_SCHEMA = 'scriptmerge.preset';

// Sections a preset is allowed to carry. Privacy and ui stay user-local.
export const PRESET_SECTIONS = ['appearance', 'editor', 'merge', 'org'];

const isObject = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

export function pickPresetSections(preferences) {
  const picked = {};
  PRESET_SECTIONS.forEach((section) => {
    if (isObject(preferences[section])) {
      picked[section] = structuredClone(preferences[section]);
    }
  });
  return picked;
}

export function createPreset(name, preferences) {
  return {
    id: uid(),
    name: name.trim() || 'Untitled preset',
    createdAt: new Date().toISOString(),
    preferences: pickPresetSections(preferences),
  };
}

export function loadPresets() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PRESETS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePresets(presets) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  } catch {
    /* storage unavailable */
  }
}

export function presetToFile(preset) {
  return JSON.stringify(
    {
      schema: PRESET_SCHEMA,
      version: 1,
      name: preset.name,
      exportedAt: new Date().toISOString(),
      preferences: preset.preferences,
    },
    null,
    2,
  );
}

// Accepts a preset file or a raw preferences object.
export function parsePresetFile(text) {
  const data = JSON.parse(text);
  if (!isObject(data)) throw new Error('The file does not contain a preset.');
  const source = isObject(data.preferences) ? data.preferences : data;
  const name = typeof data.name === 'string' ? data.name : 'Imported preset';
  return { name, preferences: pickPresetSections(migratePreferences(source)) };
}
