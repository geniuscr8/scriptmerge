import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadPresets, savePresets } from './presets';
import { PRESETS_KEY } from './presets';
import { DEFAULT_PREFERENCES } from './preferences';

function fakeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    map,
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, value),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('preset persistence', () => {
  it('returns an empty list without a window', () => {
    expect(loadPresets()).toEqual([]);
  });

  it('round-trips complete presets through localStorage', () => {
    const storage = fakeStorage();
    vi.stubGlobal('window', { localStorage: storage });

    const presets = [
      {
        id: '1',
        name: 'Acme',
        createdAt: '2026-01-01T00:00:00.000Z',
        preferences: {
          appearance: DEFAULT_PREFERENCES.appearance,
          editor: DEFAULT_PREFERENCES.editor,
          merge: DEFAULT_PREFERENCES.merge,
          org: DEFAULT_PREFERENCES.org,
        },
      },
    ];
    savePresets(presets);
    expect(JSON.parse(storage.map.get(PRESETS_KEY))).toEqual(presets);
    expect(loadPresets()).toEqual(presets);
  });

  it('sanitizes stored presets, migrates accents and drops bad entries', () => {
    vi.stubGlobal('window', {
      localStorage: fakeStorage({
        [PRESETS_KEY]: JSON.stringify([
          null,
          { id: 'bad', name: 'No prefs' },
          {
            id: 'legacy',
            name: '  Old preset  ',
            preferences: { appearance: { accent: 'indigo', theme: 'dark' } },
          },
        ]),
      }),
    });

    const loaded = loadPresets();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]).toMatchObject({ id: 'legacy', name: 'Old preset' });
    expect(loaded[0].preferences.appearance).toMatchObject({
      accent: 'green',
      theme: 'dark',
    });
    // Missing sections are filled from defaults so applying is always safe.
    expect(loaded[0].preferences.merge).toEqual(DEFAULT_PREFERENCES.merge);
  });

  it('returns an empty list for corrupt or non-array data', () => {
    vi.stubGlobal('window', {
      localStorage: fakeStorage({ [PRESETS_KEY]: '{bad' }),
    });
    expect(loadPresets()).toEqual([]);

    vi.stubGlobal('window', {
      localStorage: fakeStorage({ [PRESETS_KEY]: '{"a":1}' }),
    });
    expect(loadPresets()).toEqual([]);
  });

  it('swallows storage errors', () => {
    vi.stubGlobal('window', {
      localStorage: {
        setItem: () => {
          throw new Error('quota');
        },
        getItem: () => {
          throw new Error('denied');
        },
      },
    });
    expect(() => savePresets([])).not.toThrow();
    expect(loadPresets()).toEqual([]);
  });
});
