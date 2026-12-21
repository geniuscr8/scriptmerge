import { afterEach, describe, expect, it, vi } from 'vitest';
import { createId } from './id';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('createId', () => {
  it('uses crypto.randomUUID when available', () => {
    vi.stubGlobal('crypto', { randomUUID: () => 'uuid-123' });
    expect(createId()).toBe('uuid-123');
  });

  it('falls back to timestamp-random ids when crypto is unavailable', () => {
    vi.stubGlobal('crypto', undefined);
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.123456)
      .mockReturnValueOnce(0.654321);
    const first = createId();
    const second = createId();
    expect(first).toMatch(/^[a-z0-9]+-[a-z0-9]+$/);
    expect(second).toMatch(/^[a-z0-9]+-[a-z0-9]+$/);
    expect(first).not.toBe(second);
  });
});
