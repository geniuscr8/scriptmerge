import { describe, expect, it } from 'vitest';
import { byteLength, firstLine, formatBytes, slugify } from './format';

describe('byteLength', () => {
  it('counts UTF-8 bytes, not characters', () => {
    expect(byteLength('abc')).toBe(3);
    expect(byteLength('é')).toBe(2);
    expect(byteLength('✓')).toBe(3);
  });

  it('treats missing input as empty', () => {
    expect(byteLength('')).toBe(0);
    expect(byteLength(undefined)).toBe(0);
    expect(byteLength(null)).toBe(0);
  });
});

describe('formatBytes', () => {
  it('formats zero as 0 B', () => {
    expect(formatBytes(0)).toBe('0 B');
  });

  it('keeps byte values unitless-scaled', () => {
    expect(formatBytes(512)).toBe('512 B');
  });

  it('shows one decimal below 10 units', () => {
    expect(formatBytes(1024)).toBe('1.0 KB');
    expect(formatBytes(1536)).toBe('1.5 KB');
  });

  it('rounds at 10 units and above', () => {
    expect(formatBytes(10 * 1024)).toBe('10 KB');
    expect(formatBytes(1048576)).toBe('1.0 MB');
  });

  it('caps at GB', () => {
    expect(formatBytes(1024 ** 3)).toBe('1.0 GB');
    expect(formatBytes(1024 ** 4)).toBe('1024 GB');
  });
});

describe('firstLine', () => {
  it('returns the first non-empty line, trimmed', () => {
    expect(firstLine('\n\n   hello  \nworld')).toBe('hello');
  });

  it('returns an empty string for empty input', () => {
    expect(firstLine('')).toBe('');
    expect(firstLine('   \n\t')).toBe('');
  });
});

describe('slugify', () => {
  it('turns preset names into safe filename slugs', () => {
    expect(slugify('Team Default')).toBe('team-default');
    expect(slugify('  Acme / Prod_v2!! ')).toBe('acme-prod-v2');
  });

  it('uses a fallback for empty or non-alphanumeric values', () => {
    expect(slugify('')).toBe('preset');
    expect(slugify('   ')).toBe('preset');
    expect(slugify(undefined)).toBe('preset');
    expect(slugify('***', 'profile')).toBe('profile');
  });
});
