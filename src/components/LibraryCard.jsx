import React, { useMemo, useState } from 'react';
import {
  Bolt,
  Books,
  Check,
  ChevronDown,
  ChevronUp,
  Clipboard,
  Code,
  Database,
  Link,
  Plus,
} from 'meteor-icons';
import CodeBlock from './CodeBlock';
import Icon from './Icon';
import {
  LIBRARY_CATEGORIES,
  filterLibrarySnippets,
} from '../lib/library';

const ICONS = {
  code: Code,
  bolt: Bolt,
  link: Link,
  database: Database,
  clipboard: Clipboard,
};

const PREVIEW_EDITOR = {
  fontSize: 'small',
  tabWidth: 2,
  lineNumbers: false,
  wordWrap: true,
};

export default function LibraryCard({ onAddSnippet, addedSnippetIds = [] }) {
  const [category, setCategory] = useState('All');
  const [expandedId, setExpandedId] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const added = useMemo(() => new Set(addedSnippetIds), [addedSnippetIds]);
  const snippets = useMemo(
    () => filterLibrarySnippets(category),
    [category],
  );
  const canCollapse = category === 'All' && snippets.length > 4;
  const visible =
    canCollapse && !showAll ? snippets.slice(0, 4) : snippets;

  return (
    <section className="card library-card" aria-labelledby="library-title">
      <div className="card-head">
        <div>
          <p className="step-label">Snippet library</p>
          <h2 className="card-title" id="library-title">
            Library
          </h2>
        </div>
        <span className="count-pill" aria-label="Library snippets">
          {String(snippets.length).padStart(2, '0')}
        </span>
      </div>

      <div className="library-intro-row">
        <p className="library-intro">
          Ready-made helpers. Add one as a source script and merge it like any
          uploaded file.
        </p>
        <span className="library-badge" title="Snippet library">
          <Icon glyph={Books} />
          <span>Built-in</span>
        </span>
      </div>

      <div
        className="library-filter"
        role="group"
        aria-label="Filter library by category"
      >
        {LIBRARY_CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            className={`lib-chip${category === item ? ' is-active' : ''}`}
            aria-pressed={category === item}
            onClick={() => {
              setCategory(item);
              setShowAll(false);
            }}
          >
            {item}
          </button>
        ))}
      </div>

      <ul className="library-list" aria-label="Library snippets">
        {visible.map((snippet) => {
          const Glyph = ICONS[snippet.icon] || Code;
          const isAdded = added.has(snippet.id);
          const isOpen = expandedId === snippet.id;
          return (
            <li className="library-item" key={snippet.id}>
              <div className="library-item-top">
                <span className="library-item-icon" aria-hidden="true">
                  <Icon glyph={Glyph} />
                </span>
                <div className="library-item-info">
                  <div className="library-item-title-row">
                    <h3 className="library-item-title">{snippet.title}</h3>
                    <span className="library-category">{snippet.category}</span>
                  </div>
                  <p className="library-item-desc">{snippet.description}</p>
                </div>
              </div>

              <div className="library-item-actions">
                <button
                  type="button"
                  className={`btn btn-sm ${
                    isAdded ? 'btn-secondary' : 'btn-primary'
                  }`}
                  onClick={() => onAddSnippet(snippet)}
                  disabled={isAdded}
                  aria-label={
                    isAdded
                      ? `${snippet.title} already added`
                      : `Add ${snippet.title} to workspace`
                  }
                >
                  <Icon glyph={isAdded ? Check : Plus} />
                  {isAdded ? 'Added' : 'Add'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setExpandedId(isOpen ? null : snippet.id)}
                  aria-expanded={isOpen}
                  aria-controls={`library-code-${snippet.id}`}
                >
                  <Icon glyph={Code} />
                  {isOpen ? 'Hide code' : 'Preview'}
                </button>
                <span className="library-item-file">{snippet.fileName}</span>
              </div>

              {isOpen && (
                <div className="library-code-wrap" id={`library-code-${snippet.id}`}>
                  <CodeBlock
                    code={snippet.code}
                    editor={PREVIEW_EDITOR}
                    className="library-code"
                    ariaLabel={`${snippet.title} source code`}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {canCollapse && (
        <button
          type="button"
          className="btn btn-secondary btn-sm library-toggle"
          onClick={() => setShowAll((value) => !value)}
          aria-expanded={showAll}
        >
          <Icon glyph={showAll ? ChevronUp : ChevronDown} />
          {showAll
            ? 'Show fewer snippets'
            : `Show all ${snippets.length} snippets`}
        </button>
      )}
    </section>
  );
}
