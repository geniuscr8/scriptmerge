import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ONBOARDING_KEY,
  ONBOARDING_STEPS,
  ONBOARDING_VALUE,
  completeOnboarding,
  hasCompletedOnboarding,
  resetOnboarding,
} from './onboarding';

function makeStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    store,
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('onboarding metadata', () => {
  it('defines exactly three ordered tour steps', () => {
    expect(ONBOARDING_STEPS.map((step) => step.id)).toEqual([
      'intro',
      'features',
      'how-to',
    ]);
    expect(ONBOARDING_STEPS.every((step) => step.label.length > 0)).toBe(true);
  });
});

describe('onboarding persistence', () => {
  it('reports incomplete before completion and complete after', () => {
    const storage = makeStorage();
    expect(hasCompletedOnboarding(storage)).toBe(false);

    expect(completeOnboarding(storage)).toBe(true);
    expect(storage.store.get(ONBOARDING_KEY)).toBe(ONBOARDING_VALUE);
    expect(hasCompletedOnboarding(storage)).toBe(true);
  });

  it('resets the tour marker for replay', () => {
    const storage = makeStorage({ [ONBOARDING_KEY]: ONBOARDING_VALUE });
    expect(resetOnboarding(storage)).toBe(true);
    expect(hasCompletedOnboarding(storage)).toBe(false);
  });

  it('uses window.localStorage when no storage is injected', () => {
    const storage = makeStorage();
    vi.stubGlobal('window', { localStorage: storage });

    expect(hasCompletedOnboarding()).toBe(false);
    expect(completeOnboarding()).toBe(true);
    expect(hasCompletedOnboarding()).toBe(true);
    expect(resetOnboarding()).toBe(true);
    expect(hasCompletedOnboarding()).toBe(false);
  });

  it('treats missing or blocked storage as complete', () => {
    expect(hasCompletedOnboarding(null)).toBe(true);
    expect(completeOnboarding(null)).toBe(false);
    expect(resetOnboarding(null)).toBe(false);

    const throwing = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    expect(hasCompletedOnboarding(throwing)).toBe(true);
    expect(completeOnboarding(throwing)).toBe(false);
    expect(resetOnboarding(throwing)).toBe(false);
  });

  it('handles a window without localStorage access', () => {
    vi.stubGlobal('window', {});
    expect(hasCompletedOnboarding()).toBe(true);
  });
});
