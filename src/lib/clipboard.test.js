import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyText } from './clipboard';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('copyText', () => {
  it('writes through the async Clipboard API when available', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    await expect(copyText('hello')).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith('hello');
  });

  it('falls back to a temporary textarea when the Clipboard API fails', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
    });
    const area = {
      value: '',
      style: {},
      setAttribute: vi.fn(),
      select: vi.fn(),
      remove: vi.fn(),
    };
    const appendChild = vi.fn();
    const execCommand = vi.fn().mockReturnValue(true);
    vi.stubGlobal('document', {
      createElement: vi.fn().mockReturnValue(area),
      body: { appendChild },
      execCommand,
    });

    await expect(copyText('fallback text')).resolves.toBe(true);
    expect(area.value).toBe('fallback text');
    expect(area.setAttribute).toHaveBeenCalledWith('readonly', '');
    expect(appendChild).toHaveBeenCalledWith(area);
    expect(area.select).toHaveBeenCalled();
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(area.remove).toHaveBeenCalled();
  });

  it('returns false when the legacy copy command fails or is unavailable', async () => {
    vi.stubGlobal('navigator', {});
    const area = {
      value: '',
      style: {},
      setAttribute: vi.fn(),
      select: vi.fn(),
      remove: vi.fn(),
    };
    vi.stubGlobal('document', {
      createElement: () => area,
      body: { appendChild: vi.fn() },
      execCommand: vi.fn().mockReturnValue(false),
    });
    await expect(copyText('nope')).resolves.toBe(false);

    vi.stubGlobal('document', {
      createElement: () => area,
      body: { appendChild: vi.fn() },
    });
    await expect(copyText('nope')).resolves.toBe(false);
  });

  it('returns false without a document or clipboard support', async () => {
    vi.stubGlobal('navigator', undefined);
    vi.stubGlobal('document', undefined);
    await expect(copyText('anything')).resolves.toBe(false);
    await expect(copyText(null)).resolves.toBe(false);
  });
});
