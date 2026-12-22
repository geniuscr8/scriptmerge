import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Code, Gear, Github, Moon, Sparkles, Sun, Trash } from 'meteor-icons';
import Icon from './components/Icon';
import DocsPanel from './components/DocsPanel';
import FileUpload from './components/FileUpload';
import LibraryCard from './components/LibraryCard';
import Onboarding from './components/Onboarding';
import PreviewCard from './components/PreviewCard';
import ScriptList from './components/ScriptList';
import ScriptMerge from './components/ScriptMerge';
import SettingsPanel from './components/SettingsPanel';
import StatsCard from './components/StatsCard';
import { createId } from './lib/id';
import {
  createLibraryFileEntry,
  createLibraryScript,
} from './lib/library';
import { buildBundle } from './lib/merge';
import { createSampleWorkspace } from './lib/sample';
import {
  createFileEntry,
  extractScripts,
  joinInlineScripts,
  readFileText,
  withScriptCounts,
} from './lib/scripts';
import { validateSyntax } from './lib/validate';
import { useAppStore } from './store/useAppStore';

const REPO_URL = 'https://github.com/geniuscr8/scriptmerge';

const initialSample = createSampleWorkspace();

export default function App() {
  const [files, setFiles] = useState(initialSample.files);
  const [scripts, setScripts] = useState(initialSample.scripts);
  const [mergedScript, setMergedScript] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [parseProgress, setParseProgress] = useState({ done: 0, total: 0 });
  const uploadQueueRef = useRef(Promise.resolve());
  const uploadSessionRef = useRef(0);
  const appearanceTheme = useAppStore((s) => s.preferences.appearance.theme);
  const mergeSettings = useAppStore((s) => s.preferences.merge);
  const org = useAppStore((s) => s.preferences.org);
  const openSettings = useAppStore((s) => s.openSettings);
  const openDocs = useAppStore((s) => s.openDocs);
  const updateAppearance = useAppStore((s) => s.updateAppearance);
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
  );

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => setSystemDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const theme =
    appearanceTheme === 'system'
      ? systemDark
        ? 'dark'
        : 'light'
      : appearanceTheme;

  // Any merge or branding change makes a previously built bundle stale.
  useEffect(() => {
    setMergedScript('');
    setTestResult(null);
  }, [mergeSettings, org.name, org.license]);

  const invalidateOutput = () => {
    setMergedScript('');
    setTestResult(null);
  };

  const advanceProgress = () =>
    setParseProgress((progress) => ({
      ...progress,
      done: progress.done + 1,
    }));

  const handleFilesAdded = (newFiles) => {
    setUploadError('');
    if (newFiles.length === 0) return;

    const session = uploadSessionRef.current;
    setParseProgress((progress) =>
      progress.done >= progress.total
        ? { done: 0, total: newFiles.length }
        : { done: progress.done, total: progress.total + newFiles.length },
    );

    // Read files one at a time so script order matches upload order, and tag
    // each batch with a session so Reset can discard in-flight reads.
    uploadQueueRef.current = uploadQueueRef.current.then(async () => {
      for (const file of newFiles) {
        if (session !== uploadSessionRef.current) return;
        try {
          const content = await readFileText(file);
          if (session !== uploadSessionRef.current) return;
          const fileId = createId();
          const fileScripts = extractScripts(content, file.name, fileId);
          setFiles((prev) => [...prev, createFileEntry(file, fileId)]);
          setScripts((prev) => [...prev, ...fileScripts]);
          invalidateOutput();
        } catch {
          if (session !== uploadSessionRef.current) return;
          setUploadError(`Couldn't read ${file.name}. Try uploading it again.`);
        }
        advanceProgress();
      }
    });
  };

  const handleRemoveFile = (fileId) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
    setScripts((prev) => prev.filter((s) => s.fileId !== fileId));
    invalidateOutput();
  };

  const handleRemoveScript = (scriptId) => {
    const target = scripts.find((script) => script.id === scriptId);
    setScripts((prev) => prev.filter((s) => s.id !== scriptId));
    if (target?.snippetId) {
      setFiles((prev) => prev.filter((f) => f.id !== target.fileId));
    }
    invalidateOutput();
  };

  const handleAddSnippet = (snippet) => {
    const fileId = createId();
    setFiles((prev) => [
      ...prev,
      createLibraryFileEntry(snippet, fileId),
    ]);
    setScripts((prev) => [
      ...prev,
      createLibraryScript(snippet, fileId),
    ]);
    invalidateOutput();
  };

  const resetWorkspace = () => {
    uploadSessionRef.current += 1;
    uploadQueueRef.current = Promise.resolve();
    setUploadError('');
    setParseProgress({ done: 0, total: 0 });
    invalidateOutput();
  };

  const handleClearAll = () => {
    resetWorkspace();
    setFiles([]);
    setScripts([]);
  };

  const handleLoadSample = () => {
    const sample = createSampleWorkspace();
    resetWorkspace();
    setFiles(sample.files);
    setScripts(sample.scripts);
  };

  const handleMerge = () => {
    setMergedScript(
      buildBundle({ scripts, settings: mergeSettings, org }),
    );
    setTestResult(null);
  };

  const handleValidate = () => {
    const code = mergedScript || joinInlineScripts(scripts);

    setTestResult(
      validateSyntax(code, {
        module: mergeSettings.outputWrapper === 'esm',
      }),
    );
  };

  const fileEntries = withScriptCounts(files, scripts);
  const addedSnippetIds = useMemo(
    () => scripts.map((script) => script.snippetId).filter(Boolean),
    [scripts],
  );
  const previewScript = useMemo(() => {
    if (scripts.length === 0) return '';
    return buildBundle({ scripts, settings: mergeSettings, org });
  }, [scripts, mergeSettings, org]);

  return (
    <div className="app-shell">
      <header className="appbar">
        <div className="appbar-inner">
          <a className="brand" href="./" aria-label="ScriptMerge home">
            <span className="brand-mark" aria-hidden="true">
              {org.logo ? (
                <img className="brand-logo" src={org.logo} alt="" />
              ) : (
                <Icon glyph={Code} />
              )}
            </span>
            <span>
              <span className="brand-name">ScriptMerge</span>
              <span className="brand-sub">extract · merge · validate</span>
            </span>
          </a>

          <div className="appbar-actions">
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={openDocs}
              aria-label="Open documentation"
              title="Documentation"
            >
              <Icon glyph={BookOpen} />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={openSettings}
              aria-label="Open settings"
              title="Settings"
            >
              <Icon glyph={Gear} />
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() =>
                updateAppearance({ theme: theme === 'dark' ? 'light' : 'dark' })
              }
              aria-label={`Switch to ${
                theme === 'dark' ? 'light' : 'dark'
              } theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              <Icon glyph={theme === 'dark' ? Sun : Moon} />
            </button>
            <a
              className="btn btn-secondary"
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
            >
              <Icon glyph={Github} />
              <span className="hide-xs">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <main className="workspace">
        <section className="intro">
          <div>
            <p className="eyebrow">Developer tool</p>
            <h1>Script workbench</h1>
            <p className="intro-copy">
              Upload HTML or JS sources, add helpers from the library, preview
              the merged bundle live, validate the syntax and export.
            </p>
          </div>
          {files.length > 0 && (
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={handleClearAll}
            >
              <Icon glyph={Trash} />
              Reset all
            </button>
          )}
        </section>

        <StatsCard
          files={files}
          scripts={scripts}
          mergedScript={mergedScript}
        />

        <div className="workbench">
          <div className="workbench-side">
            <FileUpload
              files={fileEntries}
              onFilesAdded={handleFilesAdded}
              onRejected={setUploadError}
              onRemoveFile={handleRemoveFile}
              error={uploadError}
              progress={parseProgress}
            />
            <LibraryCard
              onAddSnippet={handleAddSnippet}
              addedSnippetIds={addedSnippetIds}
            />
          </div>

          <div className="workbench-main">
            <ScriptList
              scripts={scripts}
              onRemoveScript={handleRemoveScript}
              onLoadSample={handleLoadSample}
            />
            <PreviewCard
              code={previewScript}
              scriptCount={scripts.length}
              wrapper={mergeSettings.outputWrapper}
            />
            <ScriptMerge
              mergedScript={mergedScript}
              scriptCount={scripts.length}
              onMerge={handleMerge}
              onValidate={handleValidate}
              testResult={testResult}
            />
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="footer-mark" aria-hidden="true">
              <Icon glyph={Code} />
            </span>
            <span className="footer-text">
              <span className="footer-name">ScriptMerge</span>
              <span className="footer-tagline">
                Extract, merge &amp; validate scripts in your browser.
              </span>
            </span>
          </div>

          <div className="footer-meta">
            <span>React 19 + Vite</span>
            <span className="footer-dot" aria-hidden="true" />
            <span>Powered by AntiGem</span>
            {org.name && (
              <>
                <span className="footer-dot" aria-hidden="true" />
                <span>{org.name}</span>
              </>
            )}
            <span className="footer-credit">
              <span className="credit-prefix">Crafted by</span>
              <span className="credit-badge" title="Credits">
                <span className="credit-badge-icon" aria-hidden="true">
                  <Icon glyph={Sparkles} />
                </span>
                <span className="credit-badge-name">codegod</span>
              </span>
            </span>
            <button type="button" className="footer-link" onClick={openDocs}>
              Documentation
            </button>
          </div>
        </div>
      </footer>

      <SettingsPanel />
      <DocsPanel />
      <Onboarding />
    </div>
  );
}
