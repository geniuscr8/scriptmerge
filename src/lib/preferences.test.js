import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PREFERENCES,
  PREFERENCES_VERSION,
  migratePreferences,
  parsePreferencesFile,
} from './preferences';

const accentFor = (accent) =>
  migratePreferences({ appearance: { accent } }).appearance.accent;

describe('migratePreferences', () => {
  it('returns a clone of the defaults for missing input', () => {
    const result = migratePreferences(null);
    expect(result).toEqual(DEFAULT_PREFERENCES);
    expect(result).not.toBe(DEFAULT_PREFERENCES);
    expect(result.appearance).not.toBe(DEFAULT_PREFERENCES.appearance);
  });

  it('deep-merges stored values over the defaults', () => {
    const result = migratePreferences({ appearance: { theme: 'dark' } });
    expect(result.appearance.theme).toBe('dark');
    expect(result.appearance.accent).toBe(DEFAULT_PREFERENCES.appearance.accent);
    expect(result.merge.headerTemplate).toBe(
      DEFAULT_PREFERENCES.merge.headerTemplate,
    );
  });

  it('ignores unknown keys and wrong value types', () => {
    const result = migratePreferences({
      appearance: { theme: 42, unknown: 'x' },
      unknown: { a: 1 },
    });
    expect(result.appearance.theme).toBe('dark');
    expect(result).not.toHaveProperty('unknown');
    expect(result.appearance).not.toHaveProperty('unknown');
  });

  it('ignores arrays where objects are expected', () => {
    const result = migratePreferences({ appearance: [] });
    expect(result.appearance).toEqual(DEFAULT_PREFERENCES.appearance);
  });

  it('migrates the legacy flat v0 shape', () => {
    const result = migratePreferences({ theme: 'light', fontSize: 'large' });
    expect(result.appearance.theme).toBe('light');
    expect(result.appearance.fontScale).toBe(108);
    expect(result.editor.fontSize).toBe('large');
  });

  it('applies a legacy theme key when nothing newer exists', () => {
    expect(migratePreferences({}, { legacyTheme: 'dark' }).appearance.theme).toBe(
      'dark',
    );
    expect(
      migratePreferences(
        { appearance: { theme: 'light' } },
        { legacyTheme: 'dark' },
      ).appearance.theme,
    ).toBe('light');
  });

  it('always stamps the current schema version', () => {
    expect(migratePreferences({ version: 0 }).version).toBe(
      PREFERENCES_VERSION,
    );
  });

  it('re-maps retired accent ids onto the brand palette', () => {
    expect(accentFor('gold')).toBe('green');
    expect(accentFor('indigo')).toBe('green');
    expect(accentFor('amber')).toBe('green');
    expect(accentFor('violet')).toBe('deepblue');
    expect(accentFor('cyan')).toBe('royal');
    // Current presets and custom colors are left untouched.
    expect(accentFor('green')).toBe('green');
    expect(accentFor('rose')).toBe('rose');
    expect(accentFor('#123456')).toBe('#123456');
  });

  it('defaults to the green brand accent', () => {
    expect(DEFAULT_PREFERENCES.appearance.accent).toBe('green');
  });

  it('falls back to green for unknown accent ids and preserves hex colors', () => {
    expect(accentFor('neon')).toBe('green');
    expect(accentFor('')).toBe('green');
    expect(accentFor(42)).toBe('green');
    expect(accentFor('#abc')).toBe('#abc');
    expect(accentFor('#ABCDEF')).toBe('#ABCDEF');
  });

  it('normalizes invalid enum values and clamps the font scale', () => {
    const result = migratePreferences({
      appearance: {
        theme: 'neon',
        density: 'huge',
        radius: 'blobby',
        motion: 'fast',
        contrast: 'extreme',
        fontScale: 999,
      },
      editor: { fontSize: 'giant', tabWidth: 3 },
      merge: { sortScripts: 'random', outputWrapper: 'umd', separator: 7 },
    });

    expect(result.appearance).toMatchObject({
      theme: 'dark',
      density: 'comfortable',
      radius: 'default',
      motion: 'full',
      contrast: 'normal',
      fontScale: 115,
    });
    expect(result.editor).toMatchObject({ fontSize: 'medium', tabWidth: 2 });
    expect(result.merge).toMatchObject({
      sortScripts: 'order',
      outputWrapper: 'classic',
      separator: '\n\n',
    });

    expect(
      migratePreferences({ appearance: { fontScale: 10 } }).appearance
        .fontScale,
    ).toBe(90);
    expect(
      migratePreferences({ appearance: { fontScale: 'big' } }).appearance
        .fontScale,
    ).toBe(100);
  });

  it('keeps the current appearance shape when migrating a v0 mixed shape', () => {
    const result = migratePreferences({
      appearance: { theme: 'dark', accent: 'rose' },
      editor: { lineNumbers: false },
      fontSize: 'large',
    });
    expect(result.appearance.theme).toBe('dark');
    expect(result.appearance.accent).toBe('rose');
    expect(result.editor).toMatchObject({ fontSize: 'large', lineNumbers: false });
  });
});

describe('parsePreferencesFile', () => {
  it('accepts a raw preferences object', () => {
    const result = parsePreferencesFile('{"appearance":{"theme":"dark"}}');
    expect(result.appearance.theme).toBe('dark');
  });

  it('accepts a wrapped export', () => {
    const result = parsePreferencesFile(
      '{"preferences":{"appearance":{"theme":"light"}}}',
    );
    expect(result.appearance.theme).toBe('light');
  });

  it('rejects non-object JSON', () => {
    expect(() => parsePreferencesFile('"nope"')).toThrow(
      'The file does not contain a settings object.',
    );
    expect(() => parsePreferencesFile('[]')).toThrow(
      'The file does not contain a settings object.',
    );
  });

  it('rejects invalid JSON', () => {
    expect(() => parsePreferencesFile('{oops')).toThrow();
  });
});
