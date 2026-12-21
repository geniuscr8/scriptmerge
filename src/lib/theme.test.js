import { describe, expect, it } from 'vitest';
import { resolveTheme } from './theme';

describe('resolveTheme', () => {
  it('keeps explicit themes', () => {
    expect(resolveTheme('light')).toBe('light');
    expect(resolveTheme('dark')).toBe('dark');
  });

  it('falls back to dark for "system" without a window', () => {
    expect(resolveTheme('system')).toBe('dark');
    expect(resolveTheme(undefined)).toBe('dark');
  });
});
