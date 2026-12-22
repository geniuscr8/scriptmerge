import React, { useMemo, useState } from 'react';
import { ChevronRight, Terminal, Xmark } from 'meteor-icons';
import Icon from './Icon';
import { byteLength, firstLine, formatBytes } from '../lib/format';
import {
  countScripts,
  filterScripts,
  scriptSource,
} from '../lib/scripts';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'inline', label: 'Inline' },
  { id: 'external', label: 'External' },
];

export default function ScriptList({ scripts, onRemoveScript, onLoadSample }) {
  const [filter, setFilter] = useState('all');

  const counts = useMemo(() => {
    const { total, inline, external } = countScripts(scripts);
    return { all: total, inline, external };
  }, [scripts]);

  const visible = useMemo(
    () => filterScripts(scripts, filter),
    [scripts, filter],
  );

  return (
    <section className="card" aria-labelledby="scripts-title">
      <div className="card-head">
        <div>
          <p className="step-label">Step 2 · Extract</p>
          <h2 className="card-title" id="scripts-title">
            Scripts found
          </h2>
        </div>
        {scripts.length > 0 && (
          <div className="seg" role="group" aria-label="Filter scripts by type">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                className={`seg-btn${filter === f.id ? ' is-active' : ''}`}
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
                <span>{counts[f.id]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {scripts.length === 0 ? (
        <div className="empty">
          <Icon glyph={Terminal} />
          <p className="empty-title">No scripts extracted yet</p>
          <p className="empty-copy">
            Upload an HTML file and every inline and external script tag will
            show up here for review.
          </p>
          {onLoadSample && (
            <button
              type="button"
              className="btn btn-secondary empty-action"
              onClick={onLoadSample}
            >
              Load sample scripts
            </button>
          )}
        </div>
      ) : visible.length === 0 ? (
        <div className="empty is-compact">
          No {filter} scripts in this set.
        </div>
      ) : (
        <ul className="script-list" aria-label="Extracted scripts">
          {visible.map((script, index) => (
            <li key={script.id} className="script-item">
              <details>
                <summary>
                  <Icon glyph={ChevronRight} className="chev" />
                  <span className="script-file" title={script.fileName}>
                    {script.fileName}
                  </span>
                  <span
                    className={`badge ${
                      script.isExternal ? 'badge-warning' : 'badge-accent'
                    }`}
                  >
                    {script.isExternal ? 'external' : 'inline'}
                  </span>
                  {script.snippetId && (
                    <span className="badge badge-secondary">library</span>
                  )}
                  <span className="script-preview">
                    {script.isExternal
                      ? script.src
                      : firstLine(script.content) || '// empty'}
                  </span>
                  <span className="script-size">
                    {formatBytes(byteLength(scriptSource(script)))}
                  </span>
                </summary>
                <pre className="script-body">
                  {script.isExternal
                    ? `/* External script reference */\n${script.src}`
                    : script.content || '// empty script tag'}
                </pre>
              </details>
              <button
                type="button"
                className="icon-btn is-danger script-remove"
                aria-label={`Remove ${script.fileName} script ${index + 1}`}
                onClick={() => onRemoveScript(script.id)}
              >
                <Icon glyph={Xmark} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
