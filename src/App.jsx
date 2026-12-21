import React, { useEffect, useState } from 'react';
import { Code, Gear, Github, Moon, Sparkles, Sun, Trash } from 'meteor-icons';
import Icon from './components/Icon';
import FileUpload from './components/FileUpload';
import ScriptList from './components/ScriptList';
import ScriptMerge from './components/ScriptMerge';
import SettingsPanel from './components/SettingsPanel';
import StatsCard from './components/StatsCard';
import { buildBundle } from './lib/merge';
import { useAppStore } from './store/useAppStore';

const REPO_URL = 'https://github.com/geniuscr8/scriptmerge';

const uid = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

export default function App() {
  const [files, setFiles] = useState([]);
  const [scripts, setScripts] = useState([]);
  const [mergedScript, setMergedScript] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [parseProgress, setParseProgress] = useState({ done: 0, total: 0 });
  const appearanceTheme = useAppStore((s) => s.preferences.appearance.theme);
  const mergeSettings = useAppStore((s) => s.preferences.merge);
  const org = useAppStore((s) => s.preferences.org);
  const openSettings = useAppStore((s) => s.openSettings);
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

    setParseProgress((progress) =>
      progress.done >= progress.total
        ? { done: 0, total: newFiles.length }
        : { done: progress.done, total: progress.total + newFiles.length },
    );

    newFiles.forEach((file) => {
      const fileId = uid();
      const reader = new FileReader();

      reader.onload = (event) => {
        const content = String(event.target.result ?? '');
        let fileScripts;

        if (/\.m?js$/i.test(file.name)) {
          // Plain JS files have no script tags: treat the file as one script.
          fileScripts = [
            {
              id: `${fileId}-0`,
              fileId,
              fileName: file.name,
              src: '',
              type: 'text/javascript',
              content,
              isExternal: false,
            },
          ];
        } else {
          const doc = new DOMParser().parseFromString(content, 'text/html');
          fileScripts = Array.from(doc.querySelectorAll('script')).map(
            (script, index) => ({
              id: `${fileId}-${index}`,
              fileId,
              fileName: file.name,
              src: script.getAttribute('src') || '',
              type: script.getAttribute('type') || 'text/javascript',
              content: script.innerHTML || '',
              isExternal: !!script.getAttribute('src'),
            }),
          );
        }

        setFiles((prev) => [
          ...prev,
          { id: fileId, name: file.name, size: file.size },
        ]);
        setScripts((prev) => [...prev, ...fileScripts]);
        invalidateOutput();
        advanceProgress();
      };

      reader.onerror = () => {
        setUploadError(`Couldn't read ${file.name}. Try uploading it again.`);
        advanceProgress();
      };

      reader.readAsText(file);
    });
  };

  const handleRemoveFile = (fileId) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
    setScripts((prev) => prev.filter((s) => s.fileId !== fileId));
    invalidateOutput();
  };

  const handleRemoveScript = (scriptId) => {
    setScripts((prev) => prev.filter((s) => s.id !== scriptId));
    invalidateOutput();
  };

  const handleClearAll = () => {
    setFiles([]);
    setScripts([]);
    setUploadError('');
    setParseProgress({ done: 0, total: 0 });
    invalidateOutput();
  };

  const handleMerge = () => {
    setMergedScript(
      buildBundle({ scripts, settings: mergeSettings, org }),
    );
    setTestResult(null);
  };

  const handleValidate = () => {
    const code =
      mergedScript ||
      scripts
        .filter((s) => !s.isExternal)
        .map((s) => s.content)
        .join('\n');

    if (!code.trim()) {
      setTestResult({
        ok: false,
        message: 'There is nothing to validate yet.',
      });
      return;
    }

    try {
      // Syntax-only check: compiles the code without executing it.
      new Function(code);
      setTestResult({
        ok: true,
        message: 'No syntax errors were detected in the merged code.',
      });
    } catch (error) {
      const hint = /export|import/.test(error.message)
        ? ' Note: import/export syntax only runs inside ES modules, not in a merged classic bundle.'
        : '';
      setTestResult({ ok: false, message: `${error.message}${hint}` });
    }
  };

  const fileEntries = files.map((file) => ({
    ...file,
    scriptCount: scripts.filter((s) => s.fileId === file.id).length,
  }));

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
              Upload HTML or JS sources, extract every script tag, merge them
              into one bundle, validate the syntax and export.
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
          </div>

          <div className="workbench-main">
            <ScriptList
              scripts={scripts}
              onRemoveScript={handleRemoveScript}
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
              Crafted by
              <span className="credit-badge" title="Credits">
                <Icon glyph={Sparkles} />
                codegod
              </span>
            </span>
          </div>
        </div>
      </footer>

      <SettingsPanel />
    </div>
  );
}
