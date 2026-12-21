import { describe, expect, it } from 'vitest';
import { buildBundle, renderTemplate } from './merge';

const script = (overrides = {}) => ({
  id: 's1',
  fileId: 'f1',
  fileName: 'a.html',
  src: '',
  type: 'text/javascript',
  content: 'console.log("a");',
  isExternal: false,
  ...overrides,
});

const settings = (overrides = {}) => ({
  addHeader: false,
  headerTemplate: '',
  separator: '\n\n',
  sortScripts: 'order',
  groupByFile: false,
  deduplicateScripts: false,
  preserveComments: false,
  outputWrapper: 'classic',
  ...overrides,
});

const bundle = ({ scripts = [script()], merge = {}, org = null } = {}) =>
  buildBundle({ scripts, settings: settings(merge), org });

describe('renderTemplate', () => {
  it('replaces known placeholders', () => {
    expect(renderTemplate('Scripts: {count}', { count: 3 })).toBe('Scripts: 3');
  });

  it('keeps unknown placeholders untouched', () => {
    expect(renderTemplate('{known} {unknown}', { known: 'x' })).toBe(
      'x {unknown}',
    );
  });

  it('ignores inherited object properties', () => {
    expect(renderTemplate('{toString} {constructor}', {})).toBe(
      '{toString} {constructor}',
    );
  });
});

describe('buildBundle', () => {
  it('keeps input order by default', () => {
    const out = bundle({
      scripts: [
        script({ id: 'b', fileName: 'b.html', content: 'B' }),
        script({ id: 'a', fileName: 'a.html', content: 'A' }),
      ],
    });
    expect(out.indexOf('B')).toBeLessThan(out.indexOf('A'));
  });

  it('sorts by file name when requested', () => {
    const out = bundle({
      scripts: [
        script({ id: 'b', fileName: 'b.html', content: 'B' }),
        script({ id: 'a', fileName: 'a.html', content: 'A' }),
      ],
      merge: { sortScripts: 'file' },
    });
    expect(out.indexOf('A')).toBeLessThan(out.indexOf('B'));
  });

  it('sorts largest first by size, counting external src length', () => {
    const out = bundle({
      scripts: [
        script({ id: 'small', content: 'SMALL_MARKER' }),
        script({ id: 'big', content: 'BIG_MARKER_1234567890' }),
        script({
          id: 'ext',
          isExternal: true,
          src: 'https://example.com/a-very-long-url.js',
          content: '',
        }),
      ],
      merge: { sortScripts: 'size' },
    });
    expect(out.indexOf('external script reference')).toBeLessThan(
      out.indexOf('BIG_MARKER'),
    );
    expect(out.indexOf('BIG_MARKER')).toBeLessThan(out.indexOf('SMALL_MARKER'));
  });

  it('deduplicates identical inline scripts ignoring surrounding whitespace', () => {
    const out = bundle({
      scripts: [
        script({ id: '1', content: 'same();' }),
        script({ id: '2', content: '  same();\n' }),
      ],
      merge: { deduplicateScripts: true },
    });
    expect(out.match(/same\(\);/g)).toHaveLength(1);
  });

  it('deduplicates external references by src', () => {
    const out = bundle({
      scripts: [
        script({ id: '1', isExternal: true, src: 'https://x.dev/a.js' }),
        script({ id: '2', isExternal: true, src: 'https://x.dev/a.js' }),
      ],
      merge: { deduplicateScripts: true },
    });
    expect(out.match(/https:\/\/x\.dev\/a\.js/g)).toHaveLength(1);
  });

  it('groups scripts by file, preserving first-seen file order', () => {
    const out = bundle({
      scripts: [
        script({ fileName: 'b.html', content: 'B1' }),
        script({ fileName: 'a.html', content: 'A1' }),
        script({ fileName: 'b.html', content: 'B2' }),
      ],
      merge: { groupByFile: true },
    });
    expect(out.indexOf('B1')).toBeLessThan(out.indexOf('B2'));
    expect(out.indexOf('B2')).toBeLessThan(out.indexOf('A1'));
  });

  it('renders the header template with bundle stats and license', () => {
    const out = bundle({
      scripts: [
        script({ content: 'inline' }),
        script({ isExternal: true, src: 'https://x.dev/a.js' }),
      ],
      merge: {
        addHeader: true,
        headerTemplate: 'N={scriptCount} I={inlineCount} E={externalCount}',
        separator: '',
      },
      org: { name: 'Acme', license: 'MIT' },
    });
    expect(out).toContain('N=2 I=1 E=1');
    expect(out).toContain('/* MIT */');
  });

  it('skips the header when the template is blank', () => {
    const out = bundle({
      merge: { addHeader: true, headerTemplate: '  ' },
    });
    expect(out).not.toMatch(/^\/\*/);
  });

  it('adds file comments only when comments are preserved', () => {
    const withComments = bundle({
      merge: { preserveComments: true },
      scripts: [script({ fileName: 'page.html' })],
    });
    expect(withComments).toContain('/* --- page.html --- */');

    const without = bundle({ scripts: [script({ fileName: 'page.html' })] });
    expect(without).not.toContain('page.html');
  });

  it('annotates external scripts instead of inlining them', () => {
    const out = bundle({
      scripts: [
        script({
          isExternal: true,
          src: 'https://cdn.dev/lib.js',
          content: '',
        }),
      ],
    });
    expect(out).toContain('// external script reference: https://cdn.dev/lib.js');
  });

  it('uses a custom separator between blocks', () => {
    const out = bundle({
      scripts: [script({ content: 'A' }), script({ content: 'B' })],
      merge: { separator: '\n---\n' },
    });
    expect(out).toContain('A\n---\nB');
  });

  it('wraps the bundle in an IIFE with strict mode', () => {
    const out = bundle({ merge: { outputWrapper: 'iife' } });
    expect(out.startsWith('(function () {')).toBe(true);
    expect(out).toContain("'use strict';");
    expect(out).toMatch(/\}\)\(\);\n$/);
  });

  it('wraps the bundle as an ES module with an explicit export marker', () => {
    const out = bundle({
      scripts: [script({ content: 'export const answer = 42;' })],
      merge: { outputWrapper: 'esm' },
    });
    expect(out).toContain('export const answer = 42;');
    expect(out.endsWith('export {};\n')).toBe(true);
    expect(out).not.toContain('(function () {');
  });

  it('handles an empty script list', () => {
    expect(bundle({ scripts: [] })).toBe('\n');
  });

  it('tolerates partial settings objects', () => {
    expect(() => buildBundle({ scripts: [], settings: {} })).not.toThrow();
    expect(buildBundle({ scripts: [], settings: {} })).toBe('\n');
  });
});
