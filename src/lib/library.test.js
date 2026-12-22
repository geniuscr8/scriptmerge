import { describe, expect, it } from 'vitest';
import { countScripts, withScriptCounts } from './scripts';
import {
  LIBRARY_CATEGORIES,
  LIBRARY_SNIPPETS,
  createLibraryFileEntry,
  createLibraryScript,
  filterLibrarySnippets,
  findLibrarySnippet,
} from './library';

const SUPPORTED_ICONS = new Set([
  'code',
  'bolt',
  'link',
  'database',
  'clipboard',
]);

describe('library snippets', () => {
  it('defines unique, complete snippets', () => {
    const ids = LIBRARY_SNIPPETS.map((snippet) => snippet.id);
    const files = LIBRARY_SNIPPETS.map((snippet) => snippet.fileName);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(files).size).toBe(files.length);

    for (const snippet of LIBRARY_SNIPPETS) {
      expect(snippet.title.length).toBeGreaterThan(0);
      expect(snippet.description.length).toBeGreaterThan(0);
      expect(snippet.fileName).toMatch(/\.js$/);
      expect(snippet.code.trim().length).toBeGreaterThan(0);
      expect(LIBRARY_CATEGORIES).toContain(snippet.category);
      expect(SUPPORTED_ICONS.has(snippet.icon)).toBe(true);
    }
  });

  it('filters by category and returns copies for All', () => {
    expect(filterLibrarySnippets()).toHaveLength(LIBRARY_SNIPPETS.length);
    const all = filterLibrarySnippets('All');
    expect(all).toEqual(LIBRARY_SNIPPETS);
    expect(all).not.toBe(LIBRARY_SNIPPETS);

    for (const category of LIBRARY_CATEGORIES.slice(1)) {
      const filtered = filterLibrarySnippets(category);
      expect(filtered.length).toBeGreaterThan(0);
      expect(filtered.every((item) => item.category === category)).toBe(true);
    }
    expect(filterLibrarySnippets('Missing')).toEqual([]);
  });

  it('looks up snippets by id', () => {
    expect(findLibrarySnippet('debounce')?.title).toBe('Debounce utility');
    expect(findLibrarySnippet('missing')).toBeNull();
  });

  it('creates file and script entries compatible with the workspace', () => {
    const snippet = findLibrarySnippet('fetch-json');
    const file = createLibraryFileEntry(snippet, 'file-1');
    const script = createLibraryScript(snippet, 'file-1');

    expect(file).toMatchObject({
      id: 'file-1',
      name: snippet.fileName,
      source: 'library',
      snippetId: snippet.id,
    });
    expect(file.size).toBeGreaterThan(0);

    expect(script).toMatchObject({
      id: 'file-1-0',
      fileId: 'file-1',
      fileName: snippet.fileName,
      isExternal: false,
      content: snippet.code,
      source: 'library',
      snippetId: snippet.id,
    });

    expect(countScripts([script])).toEqual({
      total: 1,
      inline: 1,
      external: 0,
    });
    expect(withScriptCounts([file], [script])[0].scriptCount).toBe(1);
  });

  it('generates ids by default', () => {
    const snippet = LIBRARY_SNIPPETS[0];
    const file = createLibraryFileEntry(snippet);
    const script = createLibraryScript(snippet);
    expect(file.id).toBeTruthy();
    expect(script.fileId).toBeTruthy();
    expect(script.id).toBe(`${script.fileId}-0`);
  });
});
