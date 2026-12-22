import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const SCRIPT = readFileSync(
  new URL('../../public/theme-init.js', import.meta.url),
  'utf8',
);

function runBoot({ stored = {}, legacyTheme = null, dark = false } = {}) {
  const storage = new Map(Object.entries(stored));
  if (legacyTheme !== null) storage.set('sm-theme', legacyTheme);

  const props = new Map();
  const root = {
    dataset: {},
    style: {
      setProperty: (key, value) => props.set(key, value),
    },
  };
  const meta = {
    content: null,
    setAttribute(name, value) {
      if (name === 'content') this.content = value;
    },
  };
  const localStorage = {
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
  };
  const window = {
    matchMedia: () => ({ matches: dark }),
  };
  const document = {
    documentElement: root,
    querySelector: (selector) =>
      selector === 'meta[name="theme-color"]' ? meta : null,
  };

  runInNewContext(SCRIPT, { localStorage, window, document });
  return { root, props, meta };
}

describe('theme-init first paint script', () => {
  it('applies default brand attributes before the app boots', () => {
    const { root, props, meta } = runBoot({ dark: true });
    expect(root.dataset).toMatchObject({
      theme: 'dark',
      accent: 'green',
      density: 'comfortable',
      radius: 'default',
      motion: 'full',
      contrast: 'normal',
    });
    expect(props.get('--font-scale')).toBe('1');
    expect(meta.content).toBe('#07080a');
  });

  it('derives all custom accent variables for the first paint', () => {
    const { root, props, meta } = runBoot({
      stored: {
        'sm-preferences-v1': JSON.stringify({
          appearance: { theme: 'light', accent: '#ff0000' },
        }),
      },
    });
    expect(root.dataset.accent).toBe('custom');
    expect(props.get('--accent')).toBe('#ff0000');
    expect(props.get('--accent-ink')).toBe('#ffffff');
    expect(props.get('--accent-strong')).toContain('85%, black');
    expect(props.get('--accent-soft')).toContain('10%');
    expect(props.get('--accent-border')).toContain('28%');
    expect(meta.content).toBe('#f6f7f9');
  });

  it('uses dark-mode mixes and dark ink for light custom accents', () => {
    const { root, props, meta } = runBoot({
      dark: true,
      stored: {
        'sm-preferences-v1': JSON.stringify({
          appearance: { accent: '#fff' },
        }),
      },
    });
    expect(root.dataset.theme).toBe('dark');
    expect(root.dataset.accent).toBe('custom');
    expect(props.get('--accent-strong')).toContain('70%, white');
    expect(props.get('--accent-soft')).toContain('14%');
    expect(props.get('--accent-ink')).toBe('#0e1116');
    expect(meta.content).toBe('#07080a');
  });

  it('migrates the legacy flat store and applies its theme and font size', () => {
    const { root, props } = runBoot({
      dark: true,
      stored: {
        scriptmerge_preferences: JSON.stringify({
          theme: 'light',
          fontSize: 'large',
        }),
      },
    });
    expect(root.dataset.theme).toBe('light');
    expect(props.get('--font-scale')).toBe('1.08');
  });

  it('maps retired accent ids and applies the legacy theme key fallback', () => {
    const { root } = runBoot({
      legacyTheme: 'dark',
      stored: {
        'sm-preferences-v1': JSON.stringify({
          appearance: { accent: 'indigo' },
        }),
      },
    });
    expect(root.dataset.accent).toBe('green');
    expect(root.dataset.theme).toBe('dark');

    const retiredBrand = runBoot({
      stored: {
        'sm-preferences-v1': JSON.stringify({
          appearance: { accent: 'gold' },
        }),
      },
    });
    expect(retiredBrand.root.dataset.accent).toBe('green');
  });

  it('sanitizes malformed stored values instead of throwing', () => {
    const { root, props } = runBoot({
      stored: {
        'sm-preferences-v1': JSON.stringify({
          appearance: {
            theme: 'neon',
            accent: 'bogus',
            density: 'huge',
            radius: 'blobby',
            motion: 'fast',
            contrast: 'extreme',
            fontScale: 999,
          },
        }),
      },
    });
    expect(root.dataset).toMatchObject({
      theme: 'dark',
      accent: 'green',
      density: 'comfortable',
      radius: 'default',
      motion: 'full',
      contrast: 'normal',
    });
    expect(props.get('--font-scale')).toBe('1.15');
  });

  it('survives corrupt JSON in storage', () => {
    const { root, props } = runBoot({
      stored: { 'sm-preferences-v1': '{not json' },
    });
    expect(root.dataset.theme).toBe('dark');
    expect(root.dataset.accent).toBe('green');
    expect(props.get('--font-scale')).toBe('1');
  });
});
