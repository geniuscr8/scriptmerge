import React, { useEffect, useRef, useState } from 'react';
import {
  BoxArchive,
  Check,
  CircleCheck,
  CircleXmark,
  Clipboard,
  Code,
  Download,
  Terminal,
} from 'meteor-icons';
import packageInfo from '../../package.json';
import Icon from './Icon';
import {
  BUNDLE_FILENAME,
  BUNDLE_ZIP_FILENAME,
  createBundleZip,
} from '../lib/bundleExport';
import { copyText } from '../lib/clipboard';
import { downloadBlob, downloadText } from '../lib/download';
import { byteLength, formatBytes } from '../lib/format';
import { useAppStore } from '../store/useAppStore';

export default function ScriptMerge({
  mergedScript,
  scriptCount,
  onMerge,
  onValidate,
  testResult,
}) {
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);
  const editor = useAppStore((s) => s.preferences.editor);

  const lines = mergedScript ? mergedScript.split('\n') : [];
  const size = formatBytes(byteLength(mergedScript));

  useEffect(
    () => () => {
      window.clearTimeout(copyTimer.current);
    },
    [],
  );

  const handleCopy = async () => {
    if (!mergedScript) return;
    const ok = await copyText(mergedScript);
    if (ok) {
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => {
        setCopied(false);
        copyTimer.current = null;
      }, 1600);
    }
  };

  const handleDownloadJs = () => {
    downloadText(mergedScript, BUNDLE_FILENAME, 'text/javascript');
  };

  const handleDownloadZip = () => {
    downloadBlob(
      createBundleZip({
        mergedScript,
        scriptCount,
        version: packageInfo.version,
      }),
      BUNDLE_ZIP_FILENAME,
    );
  };

  return (
    <section className="card" aria-labelledby="output-title">
      <div className="card-head">
        <div>
          <p className="step-label">Step 3 · Output</p>
          <h2 className="card-title" id="output-title">
            Bundle
          </h2>
        </div>
        <div className="btn-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onMerge}
            disabled={scriptCount === 0}
          >
            <Icon glyph={Code} />
            Merge scripts
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onValidate}
            disabled={scriptCount === 0}
          >
            <Icon glyph={CircleCheck} />
            Validate
          </button>
        </div>
      </div>

      {testResult && (
        <div
          className={`alert ${
            testResult.ok ? 'alert-success' : 'alert-danger'
          }`}
          role="status"
        >
          <Icon glyph={testResult.ok ? CircleCheck : CircleXmark} />
          <div>
            <p className="alert-title">
              {testResult.ok ? 'Syntax check passed' : 'Syntax error'}
            </p>
            <p className="alert-copy">{testResult.message}</p>
          </div>
        </div>
      )}

      {mergedScript ? (
        <div className="code-panel">
          <div className="code-toolbar">
            <span className="code-file">
              <span className="code-dot" aria-hidden="true" />
              <strong>{BUNDLE_FILENAME}</strong>
              <span className="code-size">
                {size} · {lines.length} lines
              </span>
            </span>
            <div className="btn-row">
              <button
                type="button"
                className={`icon-btn${copied ? ' is-success' : ''}`}
                onClick={handleCopy}
                aria-label={copied ? 'Copied' : 'Copy bundle to clipboard'}
                title={copied ? 'Copied' : 'Copy'}
              >
                <Icon glyph={copied ? Check : Clipboard} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={handleDownloadJs}
                aria-label="Download JavaScript bundle"
                title="Download .js"
              >
                <Icon glyph={Download} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={handleDownloadZip}
                aria-label="Download ZIP bundle"
                title="Download .zip"
              >
                <Icon glyph={BoxArchive} />
              </button>
            </div>
          </div>
          <pre
            className={`code-body is-${editor.fontSize}${
              editor.wordWrap ? ' is-wrap' : ''
            }`}
            style={{ tabSize: editor.tabWidth }}
            tabIndex={0}
            aria-label="Merged JavaScript bundle"
          >
            <code>
              {lines.map((line, index) => (
                <span className="code-line" key={index}>
                  {editor.lineNumbers && (
                    <span className="code-num" aria-hidden="true">
                      {index + 1}
                    </span>
                  )}
                  <span className="code-text">{line || '\u00a0'}</span>
                </span>
              ))}
            </code>
          </pre>
        </div>
      ) : (
        <div className="empty">
          <Icon glyph={Terminal} />
          <p className="empty-title">Nothing merged yet</p>
          <p className="empty-copy">
            Extract scripts from your files, then hit “Merge scripts” to build
            the bundle here.
          </p>
        </div>
      )}
    </section>
  );
}
