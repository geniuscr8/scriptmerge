import { create } from 'zustand';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  migratePreferences,
  savePreferences,
} from '../lib/preferences';
import {
  createPreset,
  loadPresets,
  savePresets,
} from '../lib/presets';
import { applyAppearance, initAppearance } from '../lib/theme';

const initialPreferences = loadPreferences();

const patchSection = (section) => (patch) => (state) => ({
  preferences: {
    ...state.preferences,
    [section]: { ...state.preferences[section], ...patch },
  },
});

export const useAppStore = create((set, get) => ({
  preferences: initialPreferences,
  presets: loadPresets(),
  isSettingsOpen: false,

  updateAppearance: (patch) => set(patchSection('appearance')(patch)),
  updateEditor: (patch) => set(patchSection('editor')(patch)),
  updateMerge: (patch) => set(patchSection('merge')(patch)),
  updateOrg: (patch) => set(patchSection('org')(patch)),

  replacePreferences: (preferences) =>
    set({ preferences: migratePreferences(preferences) }),
  resetPreferences: () => set({ preferences: structuredClone(DEFAULT_PREFERENCES) }),

  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),

  savePreset: (name) => {
    const preset = createPreset(name, get().preferences);
    set((state) => ({ presets: [preset, ...state.presets] }));
    return preset;
  },
  applyPreset: (id) => {
    const preset = get().presets.find((item) => item.id === id);
    if (!preset) return;
    const normalized = migratePreferences(preset.preferences);
    set((state) => ({
      preferences: {
        ...state.preferences,
        appearance: normalized.appearance,
        editor: normalized.editor,
        merge: normalized.merge,
        org: normalized.org,
      },
    }));
  },
  deletePreset: (id) =>
    set((state) => ({ presets: state.presets.filter((item) => item.id !== id) })),
  addPreset: (preset) =>
    set((state) => ({ presets: [preset, ...state.presets] })),
}));

// Persist and re-apply whenever preferences change.
useAppStore.subscribe((state, previous) => {
  if (state.preferences !== previous.preferences) {
    savePreferences(state.preferences);
    applyAppearance(state.preferences);
  }
  if (state.presets !== previous.presets) {
    savePresets(state.presets);
  }
});

initAppearance(initialPreferences);
