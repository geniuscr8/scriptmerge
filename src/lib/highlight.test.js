import { describe, expect, it } from 'vitest';
import { tokenizeJavaScript, tokenizeLines } from './highlight';

const join = (tokens) => tokens.map((token) => token.value).join('');

describe('tokenizeJavaScript', () => {
  it('returns an empty list for empty input', () => {
    expect(tokenizeJavaScript('')).toEqual([]);
    expect(tokenizeJavaScript(null)).toEqual([]);
  });

  it('round-trips arbitrary source exactly', () => {
    const source = [
      '/* block comment',
      '   spanning lines */',
      "const greeting = 'hello // not a comment';",
      'const template = `line one',
      'line two ${greeting}`;',
      'function greet(name) {',
      '  if (name === null) return 42; // trailing',
      '  return `${greeting}, ${name}!`;',
      '}',
    ].join('\n');
    expect(join(tokenizeJavaScript(source))).toBe(source);
  });

  it('classifies comments, strings, numbers, keywords, literals and functions', () => {
    const tokens = tokenizeJavaScript(
      'const value = 12.5; // note\nif (isReady()) return `ok`;',
    );
    const byValue = (value) =>
      tokens.find((token) => token.value === value)?.type;

    expect(byValue('const')).toBe('keyword');
    expect(byValue('if')).toBe('keyword');
    expect(byValue('return')).toBe('keyword');
    expect(byValue('12.5')).toBe('number');
    expect(byValue('// note')).toBe('comment');
    expect(byValue('`ok`')).toBe('string');
    expect(byValue('isReady')).toBe('function');
    expect(byValue('value')).toBe('plain');
    expect(byValue(';')).toBe('plain');
  });

  it('treats literals separately and handles strings with escapes', () => {
    const tokens = tokenizeJavaScript(
      'this.x = "a \\"quoted\\" value"; true; false; null; undefined;',
    );
    expect(tokens.find((token) => token.value === 'this')?.type).toBe(
      'literal',
    );
    expect(tokens.find((token) => token.value === 'true')?.type).toBe(
      'literal',
    );
    expect(tokens.find((token) => token.value === 'null')?.type).toBe(
      'literal',
    );
    expect(
      tokens.some(
        (token) =>
          token.type === 'string' && token.value === '"a \\"quoted\\" value"',
      ),
    ).toBe(true);
  });

  it('handles unterminated comments and strings without throwing', () => {
    const source = "const broken = 'oops\n/* unfinished";
    expect(join(tokenizeJavaScript(source))).toBe(source);
  });
});

describe('tokenizeLines', () => {
  it('splits tokens by newline and preserves content', () => {
    const source = 'const a = 1;\n\n/* two\nlines */ return a;';
    const lines = tokenizeLines(source);
    expect(lines).toHaveLength(4);
    expect(lines.map(join).join('\n')).toBe(source);
    expect(lines[1]).toEqual([]);
    expect(lines[2][0].type).toBe('comment');
  });

  it('returns no lines for empty input', () => {
    expect(tokenizeLines('')).toEqual([]);
  });
});
