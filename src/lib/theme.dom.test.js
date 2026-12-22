import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

function makeRoot() {
  const props = new Map();
  return {
    dataset: {},
    propsMap: props,
    style: {
      setProperty: (key, value) => props.set(key, value),
      removeProperty: (key) => props.delete(key),
    },
  };
}

const appearance = (overrides = {}) => ({
  theme: 'dark',
  accent: 'green',
  density: 'comfortable',
  radius: 'default',
  motion: 'full',
  contrast: 'normal',
  fontScale: 100,
  ...overrides,
});

let root;
let meta;

beforeEach(() => {
  vi.resetModules();
  root = makeRoot();
  meta = { setAttribute: vi.fn() };
  vi.stubGlobal('document', {
    documentElement: root,
    querySelector: () => meta,
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('applyAppearance', () => {
  it('maps preferences onto data attributes and the font scale', async () => {
    const { applyAppearance } = await import('./theme');
    applyAppearance({
      appearance: appearance({
        density: 'compact',
        radius: 'round',
        motion: 'off',
        contrast: 'high',
        fontScale: 110,
      }),
    });

    expect(root.dataset).toMatchObject({
      theme: 'dark',
      accent: 'green',
      density: 'compact',
      radius: 'round',
      motion: 'off',
      contrast: 'high',
    });
    expect(root.propsMap.get('--font-scale')).toBe('1.1');
    expect(meta.setAttribute).toHaveBeenCalledWith('content', '#07080a');
  });

  it('derives accent variables for custom hex accents', async () => {
    const { applyAppearance } = await import('./theme');
    applyAppearance({ appearance: appearance({ accent: '#ff0000' }) });

    expect(root.dataset.accent).toBe('custom');
    expect(root.propsMap.get('--accent')).toBe('#ff0000');
    expect(root.propsMap.get('--accent-ink')).toBe('#ffffff');
    expect(root.propsMap.get('--accent-strong')).toContain('#ff0000');
  });

  it('picks dark ink for light custom accents', async () => {
    const { applyAppearance } = await import('./theme');
    applyAppearance({ appearance: appearance({ accent: '#ffffff' }) });
    expect(root.propsMap.get('--accent-ink')).toBe('#0e1116');
  });

  it('clears custom accent variables for named accents', async () => {
    root.propsMap.set('--accent', 'leftover');
    const { applyAppearance } = await import('./theme');
    applyAppearance({ appearance: appearance({ theme: 'light', accent: 'rose' }) });

    expect(root.dataset.accent).toBe('rose');
    expect(root.propsMap.has('--accent')).toBe(false);
    expect(meta.setAttribute).toHaveBeenCalledWith('content', '#f6f7f9');
  });

  it('falls back to the brand accent for unknown accent ids', async () => {
    const { applyAppearance } = await import('./theme');
    applyAppearance({ appearance: appearance({ accent: 'neon' }) });
    expect(root.dataset.accent).toBe('green');
  });

  it('is a no-op without a document', async () => {
    vi.unstubAllGlobals();
    const { applyAppearance } = await import('./theme');
    expect(() => applyAppearance({ appearance: appearance() })).not.toThrow();
  });
});

describe('initAppearance', () => {
  it('follows OS theme changes while the preference is "system"', async () => {
    const media = {
      matches: false,
      addEventListener: vi.fn((_, listener) => {
        media.listener = listener;
      }),
    };
    vi.stubGlobal('window', { matchMedia: () => media });

    const { initAppearance } = await import('./theme');
    initAppearance({ appearance: appearance({ theme: 'system' }) });
    expect(root.dataset.theme).toBe('light');

    media.matches = true;
    media.listener();
    expect(root.dataset.theme).toBe('dark');

    // A second init must not register the OS listener twice.
    initAppearance({ appearance: appearance({ theme: 'system' }) });
    expect(media.addEventListener).toHaveBeenCalledTimes(1);
  });

  it('ignores OS changes for explicit themes', async () => {
    const media = {
      matches: false,
      addEventListener: vi.fn((_, listener) => {
        media.listener = listener;
      }),
    };
    vi.stubGlobal('window', { matchMedia: () => media });

    const { initAppearance } = await import('./theme');
    initAppearance({ appearance: appearance({ theme: 'light' }) });
    media.matches = true;
    media.listener();
    expect(root.dataset.theme).toBe('light');
  });
});
