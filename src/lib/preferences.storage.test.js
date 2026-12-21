import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  LEGACY_STORE_KEY,
  LEGACY_THEME_KEY,
  STORAGE_KEY,
  loadPreferences,
  savePreferences,
} from './preferences';

function fakeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, value),
    removeItem: (key) => map.delete(key),
  };
}

const stubWindow = (storage) => vi.stubGlobal('window', { localStorage: storage });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadPreferences', () => {
  it('returns defaults when no window exists', () => {
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('reads and migrates the current storage key', () => {
    stubWindow(fakeStorage({ [STORAGE_KEY]: '{"appearance":{"theme":"dark"}}' }));
    expect(loadPreferences().appearance.theme).toBe('dark');
  });

  it('migrates the legacy zustand store', () => {
    stubWindow(
      fakeStorage({
        [LEGACY_STORE_KEY]: '{"theme":"light","fontSize":"large"}',
      }),
    );
    const result = loadPreferences();
    expect(result.appearance.theme).toBe('light');
    expect(result.editor.fontSize).toBe('large');
  });

  it('prefers the current key over the legacy one', () => {
    stubWindow(
      fakeStorage({
        [STORAGE_KEY]: '{"appearance":{"theme":"dark"}}',
        [LEGACY_STORE_KEY]: '{"theme":"light"}',
      }),
    );
    expect(loadPreferences().appearance.theme).toBe('dark');
  });

  it('applies the legacy theme key', () => {
    stubWindow(fakeStorage({ [LEGACY_THEME_KEY]: 'dark' }));
    expect(loadPreferences().appearance.theme).toBe('dark');
  });

  it('falls back to defaults on corrupt JSON', () => {
    stubWindow(fakeStorage({ [STORAGE_KEY]: '{nope' }));
    expect(loadPreferences()).toEqual(DEFAULT_PREFERENCES);
  });
});

describe('savePreferences', () => {
  it('writes the current key and keeps the legacy theme in sync', () => {
    const storage = fakeStorage();
    stubWindow(storage);
    savePreferences(DEFAULT_PREFERENCES);

    expect(JSON.parse(storage.map.get(STORAGE_KEY))).toEqual(
      DEFAULT_PREFERENCES,
    );
    expect(storage.map.get(LEGACY_THEME_KEY)).toBe(
      DEFAULT_PREFERENCES.appearance.theme,
    );
  });

  it('swallows storage errors', () => {
    stubWindow({
      setItem: () => {
        throw new Error('quota');
      },
    });
    expect(() => savePreferences(DEFAULT_PREFERENCES)).not.toThrow();
  });
});
