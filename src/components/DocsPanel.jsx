import React, { useRef, useState } from 'react';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import {
  ArrowUpDown,
  BookOpen,
  Bookmark,
  Books,
  BoxArchive,
  BracketsCurly,
  Building,
  Check,
  ChevronRight,
  CircleCheck,
  CircleInfo,
  CircleQuestion,
  Clipboard,
  Code,
  Comment,
  Database,
  Devices,
  Download,
  Eye,
  FileCode,
  Filter,
  Github,
  Layers,
  Lightbulb,
  Link,
  ListChecks,
  Lock,
  Minus,
  Palette,
  Play,
  Rocket,
  ShieldCheck,
  Sliders,
  Terminal,
  Trash,
  Upload,
  Xmark,
} from 'meteor-icons';
import packageInfo from '../../package.json';
import Icon from './Icon';
import { DOCS_SECTIONS } from '../lib/docs';
import { useAppStore } from '../store/useAppStore';

const REPO_URL = 'https://github.com/geniuscr8/scriptmerge';

const SECTION_ICONS = {
  rocket: Rocket,
  upload: Upload,
  books: Books,
  eye: Eye,
  layers: Layers,
  shield: ShieldCheck,
  sliders: Sliders,
  lock: Lock,
  question: CircleQuestion,
};

const ITEM_ICONS = {
  books: Books,
  eye: Eye,
  file: FileCode,
  code: Code,
  link: Link,
  filter: Filter,
  trash: Trash,
  upload: Upload,
  sort: ArrowUpDown,
  layers: Layers,
  check: CircleCheck,
  comment: Comment,
  separator: Minus,
  validate: ListChecks,
  module: BracketsCurly,
  info: CircleInfo,
  copy: Clipboard,
  download: Download,
  archive: BoxArchive,
  palette: Palette,
  terminal: Terminal,
  building: Building,
  preset: Bookmark,
  shield: ShieldCheck,
  database: Database,
  devices: Devices,
  lock: Lock,
};

// Renders `inline code` spans inside documentation copy.
function InlineText({ text }) {
  const parts = String(text ?? '').split(/(`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.length > 1 && part.startsWith('`') && part.endsWith('`')) {
      return (
        <code className="doc-inline" key={index}>
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

function DocBlock({ block }) {
  if (block.type === 'steps') {
    return (
      <ol className="doc-steps">
        {block.items.map((item, index) => (
          <li className="doc-step" key={item.title}>
            <span className="doc-step-num" aria-hidden="true">
              {index + 1}
            </span>
            <div>
              <h3 className="doc-block-title">
                <InlineText text={item.title} />
              </h3>
              <p className="doc-block-body">
                <InlineText text={item.body} />
              </p>
            </div>
          </li>
        ))}
      </ol>
    );
  }

  if (block.type === 'list') {
    return (
      <ul className="doc-list">
        {block.items.map((item) => {
          const Glyph = ITEM_ICONS[item.icon] || Check;
          return (
            <li className="doc-item" key={item.title}>
              <span className="doc-item-icon" aria-hidden="true">
                <Icon glyph={Glyph} />
              </span>
              <div>
                <h3 className="doc-block-title">{item.title}</h3>
                <p className="doc-block-body">
                  <InlineText text={item.body} />
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  if (block.type === 'table') {
    return (
      <div className="doc-table-wrap">
        <table className="doc-table">
          <thead>
            <tr>
              {block.columns.map((column) => (
                <th key={column} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>
                    {typeof cell === 'object' && cell !== null && 'code' in cell ? (
                      <code className="doc-inline">{cell.code}</code>
                    ) : (
                      <InlineText text={cell} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (block.type === 'note') {
    return (
      <aside className="doc-note">
        <span className="doc-note-icon" aria-hidden="true">
          <Icon glyph={Lightbulb} />
        </span>
        <div>
          <h3 className="doc-block-title">
            <InlineText text={block.title} />
          </h3>
          <p className="doc-block-body">
            <InlineText text={block.body} />
          </p>
        </div>
      </aside>
    );
  }

  if (block.type === 'faq') {
    return (
      <div className="doc-faq">
        {block.items.map((item) => (
          <details className="doc-faq-item" key={item.question}>
            <summary>
              <span>{item.question}</span>
              <Icon glyph={ChevronRight} className="doc-chev" />
            </summary>
            <p className="doc-faq-answer">
              <InlineText text={item.answer} />
            </p>
          </details>
        ))}
      </div>
    );
  }

  return null;
}

export default function DocsPanel() {
  const isOpen = useAppStore((s) => s.isDocsOpen);
  const closeDocs = useAppStore((s) => s.closeDocs);
  const replayOnboarding = useAppStore((s) => s.replayOnboarding);
  const [sectionId, setSectionId] = useState(DOCS_SECTIONS[0].id);
  const bodyRef = useRef(null);

  const active =
    DOCS_SECTIONS.find((section) => section.id === sectionId) ||
    DOCS_SECTIONS[0];

  const selectSection = (id) => {
    setSectionId(id);
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  };

  return (
    <Dialog open={isOpen} onClose={closeDocs} className="docs-root">
      <DialogBackdrop className="docs-backdrop" />
      <div className="docs-viewport">
        <DialogPanel className="docs-panel">
          <header className="docs-head">
            <div className="docs-head-title">
              <span className="docs-head-icon" aria-hidden="true">
                <Icon glyph={BookOpen} />
              </span>
              <div>
                <p className="step-label">Handbook</p>
                <DialogTitle className="docs-title">Documentation</DialogTitle>
              </div>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={closeDocs}
              aria-label="Close documentation"
            >
              <Icon glyph={Xmark} />
            </button>
          </header>

          <div className="docs-layout">
            <nav className="docs-nav" aria-label="Documentation sections">
              {DOCS_SECTIONS.map((section) => {
                const Glyph = SECTION_ICONS[section.icon] || CircleInfo;
                const isActive = section.id === active.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    className={`docs-nav-item${isActive ? ' is-active' : ''}`}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => selectSection(section.id)}
                  >
                    <Icon glyph={Glyph} />
                    <span>{section.label}</span>
                  </button>
                );
              })}
            </nav>

            <div
              className="docs-body"
              ref={bodyRef}
              role="region"
              aria-label={`${active.label} documentation`}
              tabIndex={0}
            >
              <article className="docs-article" key={active.id}>
                <p className="docs-eyebrow">{active.eyebrow}</p>
                <h2 className="docs-heading">{active.title}</h2>
                <p className="docs-intro">
                  <InlineText text={active.intro} />
                </p>
                <div className="docs-blocks">
                  {active.blocks.map((block, index) => (
                    <DocBlock block={block} key={index} />
                  ))}
                </div>
              </article>
            </div>
          </div>

          <footer className="docs-foot">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={replayOnboarding}
            >
              <Icon glyph={Play} />
              Replay welcome tour
            </button>
            <a
              className="btn btn-ghost"
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
            >
              <Icon glyph={Github} />
              GitHub
            </a>
            <span className="docs-foot-note">
              v{packageInfo.version} · local-first
            </span>
          </footer>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
