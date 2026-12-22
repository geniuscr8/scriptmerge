import React from 'react';
import { Eye } from 'meteor-icons';
import CodeBlock from './CodeBlock';
import Icon from './Icon';
import { byteLength, formatBytes } from '../lib/format';
import { useAppStore } from '../store/useAppStore';

const WRAPPER_LABELS = {
  classic: 'Classic',
  iife: 'IIFE',
  esm: 'ESM',
};

export default function PreviewCard({ code, scriptCount, wrapper }) {
  const editor = useAppStore((s) => s.preferences.editor);
  const lines = code ? code.split('\n').length : 0;
  const size = formatBytes(byteLength(code));

  return (
    <section className="card preview-card" aria-labelledby="preview-title">
      <div className="card-head">
        <div>
          <p className="step-label">Step 3 · Preview</p>
          <h2 className="card-title" id="preview-title">
            Live preview
          </h2>
        </div>
        <div className="preview-meta">
          <span className="badge badge-accent preview-live-badge">
            <span className="preview-live-dot" aria-hidden="true" />
            Live
          </span>
          <span className="count-pill">
            {WRAPPER_LABELS[wrapper] || 'Classic'}
          </span>
        </div>
      </div>

      {scriptCount === 0 || !code ? (
        <div className="empty is-compact preview-empty">
          <Icon glyph={Eye} />
          <p className="empty-title">Preview is empty</p>
          <p className="empty-copy">
            Add HTML or JS sources, or pick a helper from the library, to see
            the merged bundle preview here.
          </p>
        </div>
      ) : (
        <>
          <div className="code-panel preview-panel">
            <div className="code-toolbar">
              <span className="code-file">
                <span className="code-dot" aria-hidden="true" />
                <strong>merged-bundle.js</strong>
                <span className="code-size">
                  {size} · {lines} lines
                </span>
              </span>
              <span className="preview-toolbar-note">
                {scriptCount} script{scriptCount === 1 ? '' : 's'}
              </span>
            </div>
            <CodeBlock
              code={code}
              editor={editor}
              className="preview-code"
              ariaLabel="Live merged bundle preview"
            />
          </div>
          <p className="preview-hint">
            Updates as scripts, library additions and merge settings change.
            Use “Merge scripts” in Output to build the exportable bundle.
          </p>
        </>
      )}
    </section>
  );
}
