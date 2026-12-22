import React from 'react';
import { tokenizeLines } from '../lib/highlight';

// Renders syntax-highlighted JavaScript with optional line numbers. Tokens
// are real React spans, so the strict production CSP is respected.
export default function CodeBlock({
  code,
  editor = {},
  className = '',
  ariaLabel = 'JavaScript code',
}) {
  const lines = tokenizeLines(code);
  const fontSize = editor.fontSize || 'medium';
  const lineNumbers = editor.lineNumbers !== false;
  const wrap = editor.wordWrap ? ' is-wrap' : '';

  return (
    <pre
      className={`code-body is-${fontSize}${wrap}${
        className ? ` ${className}` : ''
      }`}
      style={{ tabSize: editor.tabWidth || 2 }}
      tabIndex={0}
      aria-label={ariaLabel}
    >
      <code>
        {lines.map((tokens, index) => (
          <span className="code-line" key={index}>
            {lineNumbers && (
              <span className="code-num" aria-hidden="true">
                {index + 1}
              </span>
            )}
            <span className="code-text">
              {tokens.length === 0
                ? '\u00a0'
                : tokens.map((token, tokenIndex) =>
                    token.type === 'plain' ? (
                      <React.Fragment key={tokenIndex}>
                        {token.value}
                      </React.Fragment>
                    ) : (
                      <span
                        className={`tok-${token.type}`}
                        key={tokenIndex}
                      >
                        {token.value}
                      </span>
                    ),
                  )}
            </span>
          </span>
        ))}
      </code>
    </pre>
  );
}
