import { describe, expect, it } from 'vitest';
import {
  PRESET_SCHEMA,
  createPreset,
  parsePresetFile,
  pickPresetSections,
  presetToFile,
} from './presets';
import { DEFAULT_PREFERENCES } from './preferences';

describe('pickPresetSections', () => {
  it('keeps only shareable sections and drops local ones', () => {
    const picked = pickPresetSections(DEFAULT_PREFERENCES);
    expect(Object.keys(picked).toSorted()).toEqual([
      'appearance',
      'editor',
      'merge',
      'org',
    ]);
    expect(picked).not.toHaveProperty('privacy');
    expect(picked).not.toHaveProperty('ui');
  });

  it('deep-clones so later mutations do not leak back', () => {
    const picked = pickPresetSections(DEFAULT_PREFERENCES);
    picked.appearance.theme = 'dark';
    expect(DEFAULT_PREFERENCES.appearance.theme).toBe('system');
  });

  it('skips missing or non-object sections', () => {
    expect(pickPresetSections({ appearance: [] })).toEqual({});
  });
});

describe('createPreset', () => {
  it('creates a named preset with an id and timestamp', () => {
    const preset = createPreset('  Team default ', DEFAULT_PREFERENCES);
    expect(preset.name).toBe('Team default');
    expect(typeof preset.id).toBe('string');
    expect(preset.id.length).toBeGreaterThan(0);
    expect(new Date(preset.createdAt).toString()).not.toBe('Invalid Date');
    expect(preset.preferences.merge).toEqual(DEFAULT_PREFERENCES.merge);
  });

  it('falls back to a default name', () => {
    expect(createPreset('   ', DEFAULT_PREFERENCES).name).toBe(
      'Untitled preset',
    );
  });
});

describe('preset files', () => {
  it('exports a versioned, self-describing document', () => {
    const preset = createPreset('Acme', DEFAULT_PREFERENCES);
    const data = JSON.parse(presetToFile(preset));
    expect(data.schema).toBe(PRESET_SCHEMA);
    expect(data.version).toBe(1);
    expect(data.name).toBe('Acme');
    expect(data.preferences.appearance).toBeDefined();
  });

  it('round-trips through parsePresetFile', () => {
    const preset = createPreset('Acme', DEFAULT_PREFERENCES);
    const parsed = parsePresetFile(presetToFile(preset));
    expect(parsed.name).toBe('Acme');
    expect(parsed.preferences.appearance).toEqual(
      DEFAULT_PREFERENCES.appearance,
    );
  });

  it('accepts a raw preferences object', () => {
    const parsed = parsePresetFile('{"appearance":{"theme":"dark"}}');
    expect(parsed.name).toBe('Imported preset');
    expect(parsed.preferences.appearance.theme).toBe('dark');
  });

  it('rejects files that are not objects', () => {
    expect(() => parsePresetFile('[]')).toThrow(
      'The file does not contain a preset.',
    );
    expect(() => parsePresetFile('null')).toThrow(
      'The file does not contain a preset.',
    );
    expect(() => parsePresetFile('{bad')).toThrow();
  });
});
