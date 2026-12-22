// Lightweight JavaScript tokenizer for in-app syntax highlighting.
//
// The output is plain tokens that concatenate back to the original source, so
// rendering never uses dangerouslySetInnerHTML and stays compatible with the
// strict Content-Security-Policy.

const KEYWORDS = new Set([
  'as',
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'debugger',
  'default',
  'delete',
  'do',
  'else',
  'export',
  'extends',
  'finally',
  'for',
  'from',
  'function',
  'get',
  'if',
  'import',
  'in',
  'instanceof',
  'let',
  'new',
  'of',
  'return',
  'set',
  'static',
  'switch',
  'throw',
  'try',
  'typeof',
  'var',
  'void',
  'while',
  'with',
  'yield',
]);

const LITERALS = new Set([
  'false',
  'Infinity',
  'NaN',
  'null',
  'super',
  'this',
  'true',
  'undefined',
]);

// Alternation order matters: comments and strings must match before the
// single-character fallback so operators inside them stay part of the token.
const TOKEN_RE =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|`(?:\\[\s\S]|[^\\`])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b|\b[A-Za-z_$][\w$]*\b|\s+|[^\s])/g;

function classify(value, rest) {
  if (value.startsWith('//') || value.startsWith('/*')) return 'comment';
  if (
    value.startsWith('`') ||
    value.startsWith('"') ||
    value.startsWith("'")
  ) {
    return 'string';
  }
  if (/^\d/.test(value)) return 'number';
  if (/^[A-Za-z_$]/.test(value)) {
    if (KEYWORDS.has(value)) return 'keyword';
    if (LITERALS.has(value)) return 'literal';
    if (/^\s*\(/.test(rest)) return 'function';
  }
  return 'plain';
}

export function tokenizeJavaScript(code) {
  const text = String(code ?? '');
  if (!text) return [];
  const tokens = [];
  TOKEN_RE.lastIndex = 0;
  let match;
  while ((match = TOKEN_RE.exec(text)) !== null) {
    const value = match[0];
    const rest = text.slice(TOKEN_RE.lastIndex);
    tokens.push({ type: classify(value, rest), value });
  }
  return tokens;
}

// Split tokens into display lines while preserving exact line content.
export function tokenizeLines(code) {
  const text = String(code ?? '');
  if (!text) return [];
  const lines = [[]];
  for (const token of tokenizeJavaScript(text)) {
    const parts = token.value.split('\n');
    parts.forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ type: token.type, value: part });
    });
  }
  return lines;
}
