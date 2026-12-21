import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  countScripts,
  createFileEntry,
  extractScripts,
  filterScripts,
  isJavaScriptFile,
  joinInlineScripts,
  readFileText,
  scriptSource,
  withScriptCounts,
} from './scripts';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

class FakeFileReader {
  constructor() {
    this.listeners = {};
  }

  addEventListener(type, callback) {
    this.listeners[type] = callback;
  }

  readAsText(file) {
    if (file.fail) {
      this.listeners.error?.();
      return;
    }
    this.result = file.content;
    this.listeners.load?.();
  }
}

describe('createFileEntry', () => {
  it('copies the file metadata with a provided or generated id', () => {
    expect(createFileEntry({ name: 'a.html', size: 42 }, 'f1')).toEqual({
      id: 'f1',
      name: 'a.html',
      size: 42,
    });
    const entry = createFileEntry({ name: 'b.js', size: 7 });
    expect(entry.name).toBe('b.js');
    expect(typeof entry.id).toBe('string');
    expect(entry.id.length).toBeGreaterThan(0);
  });
});

describe('readFileText', () => {
  it('resolves the text content of a file', async () => {
    vi.stubGlobal('FileReader', FakeFileReader);
    await expect(readFileText({ content: 'hello' })).resolves.toBe('hello');
  });

  it('rejects when the reader reports an error', async () => {
    vi.stubGlobal('FileReader', FakeFileReader);
    await expect(readFileText({ fail: true })).rejects.toThrow('read failed');
  });
});

describe('isJavaScriptFile', () => {
  it('recognizes .js and .mjs files case-insensitively', () => {
    expect(isJavaScriptFile('app.js')).toBe(true);
    expect(isJavaScriptFile('MODULE.MJS')).toBe(true);
    expect(isJavaScriptFile('index.html')).toBe(false);
    expect(isJavaScriptFile(undefined)).toBe(false);
  });
});

describe('extractScripts', () => {
  it('treats a plain JavaScript file as one inline script', () => {
    const scripts = extractScripts('const x = 1;', 'app.js', 'f1');
    expect(scripts).toEqual([
      {
        id: 'f1-0',
        fileId: 'f1',
        fileName: 'app.js',
        src: '',
        type: 'text/javascript',
        content: 'const x = 1;',
        isExternal: false,
      },
    ]);
  });

  it('extracts inline and external scripts from HTML in document order', () => {
    class FakeDOMParser {
      parseFromString(html, type) {
        expect(html).toBe('<script src="a.js"></script><script>x()</script>');
        expect(type).toBe('text/html');
        return {
          querySelectorAll(selector) {
            expect(selector).toBe('script');
            return [
              {
                getAttribute: (name) =>
                  name === 'src' ? 'https://x.dev/a.js' : null,
                textContent: 'ignored',
              },
              {
                getAttribute: (name) => (name === 'type' ? 'module' : null),
                textContent: 'export const x = 1;',
              },
              {
                getAttribute: () => null,
                textContent: null,
              },
            ];
          },
        };
      }
    }
    vi.stubGlobal('DOMParser', FakeDOMParser);

    const scripts = extractScripts(
      '<script src="a.js"></script><script>x()</script>',
      'page.html',
      'f2',
    );
    expect(scripts).toEqual([
      {
        id: 'f2-0',
        fileId: 'f2',
        fileName: 'page.html',
        src: 'https://x.dev/a.js',
        type: 'text/javascript',
        content: 'ignored',
        isExternal: true,
      },
      {
        id: 'f2-1',
        fileId: 'f2',
        fileName: 'page.html',
        src: '',
        type: 'module',
        content: 'export const x = 1;',
        isExternal: false,
      },
      {
        id: 'f2-2',
        fileId: 'f2',
        fileName: 'page.html',
        src: '',
        type: 'text/javascript',
        content: '',
        isExternal: false,
      },
    ]);
  });

  it('generates a file id when none is provided and tolerates missing metadata', () => {
    class EmptyDOMParser {
      parseFromString() {
        return { querySelectorAll: () => [] };
      }
    }
    vi.stubGlobal('DOMParser', EmptyDOMParser);
    expect(extractScripts(null, undefined)).toEqual([]);
  });
});

describe('script helpers', () => {
  const scripts = [
    { id: '1', fileId: 'f1', isExternal: false, content: 'a();', src: '' },
    { id: '2', fileId: 'f1', isExternal: true, content: '', src: 'x.js' },
    { id: '3', fileId: 'f2', isExternal: false, content: 'b();', src: '' },
  ];

  it('returns the source for inline and external scripts', () => {
    expect(scriptSource(scripts[0])).toBe('a();');
    expect(scriptSource(scripts[1])).toBe('x.js');
    expect(scriptSource(null)).toBe('');
    expect(scriptSource({ isExternal: false, content: null })).toBe('');
    expect(scriptSource({ isExternal: true, src: null })).toBe('');
  });

  it('counts total, inline and external scripts safely', () => {
    expect(countScripts(scripts)).toEqual({ total: 3, inline: 2, external: 1 });
    expect(countScripts()).toEqual({ total: 0, inline: 0, external: 0 });
    expect(countScripts(null)).toEqual({ total: 0, inline: 0, external: 0 });
  });

  it('filters scripts by type without mutating the input', () => {
    expect(filterScripts(scripts, 'all')).toEqual(scripts);
    expect(filterScripts(scripts, 'all')).not.toBe(scripts);
    expect(filterScripts(scripts, 'inline').map((s) => s.id)).toEqual([
      '1',
      '3',
    ]);
    expect(filterScripts(scripts, 'external').map((s) => s.id)).toEqual(['2']);
    expect(filterScripts(undefined, 'inline')).toEqual([]);
  });

  it('joins only inline script contents', () => {
    expect(joinInlineScripts(scripts)).toBe('a();\nb();');
    expect(joinInlineScripts(scripts, '\n\n')).toBe('a();\n\nb();');
    expect(joinInlineScripts(null)).toBe('');
  });

  it('attaches per-file script counts', () => {
    const files = [
      { id: 'f1', name: 'a.html' },
      { id: 'f2', name: 'b.html' },
      { id: 'f3', name: 'c.js' },
    ];
    expect(withScriptCounts(files, scripts)).toEqual([
      { id: 'f1', name: 'a.html', scriptCount: 2 },
      { id: 'f2', name: 'b.html', scriptCount: 1 },
      { id: 'f3', name: 'c.js', scriptCount: 0 },
    ]);
    expect(withScriptCounts(undefined, undefined)).toEqual([]);
    expect(withScriptCounts(files, [null, { content: 'orphan' }])).toEqual([
      { id: 'f1', name: 'a.html', scriptCount: 0 },
      { id: 'f2', name: 'b.html', scriptCount: 0 },
      { id: 'f3', name: 'c.js', scriptCount: 0 },
    ]);
  });
});
