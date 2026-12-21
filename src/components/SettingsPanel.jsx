import React, { useRef, useState } from 'react';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { Xmark } from 'meteor-icons';
import Icon from './Icon';
import { useAppStore } from '../store/useAppStore';
import { parsePreferencesFile } from '../lib/preferences';
import { downloadJson } from '../lib/download';
import AppearanceSection from './settings/AppearanceSection';
import EditorSection from './settings/EditorSection';
import MergeSection from './settings/MergeSection';
import OrganizationSection from './settings/OrganizationSection';
import PrivacySection from './settings/PrivacySection';

const TABS = [
  { id: 'appearance', label: 'Appearance', Component: AppearanceSection },
  { id: 'editor', label: 'Editor', Component: EditorSection },
  { id: 'merge', label: 'Merge', Component: MergeSection },
  { id: 'organization', label: 'Organization', Component: OrganizationSection },
  { id: 'privacy', label: 'Privacy', Component: PrivacySection },
];

export default function SettingsPanel() {
  const isOpen = useAppStore((s) => s.isSettingsOpen);
  const closeSettings = useAppStore((s) => s.closeSettings);
  const preferences = useAppStore((s) => s.preferences);
  const replacePreferences = useAppStore((s) => s.replacePreferences);
  const resetPreferences = useAppStore((s) => s.resetPreferences);

  const [tab, setTab] = useState('appearance');
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const active = TABS.find((item) => item.id === tab) || TABS[0];
  const ActiveSection = active.Component;

  const handleExport = () => {
    downloadJson(preferences, 'scriptmerge-settings.json');
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      replacePreferences(parsePreferencesFile(await file.text()));
      setError('');
    } catch (importError) {
      setError(importError.message || 'Could not import those settings.');
    }
  };

  const handleReset = () => {
    if (!window.confirm('Reset every setting to its default value?')) return;
    resetPreferences();
    setError('');
  };

  return (
    <Dialog open={isOpen} onClose={closeSettings} className="settings-root">
      <DialogBackdrop className="settings-backdrop" />
      <div className="settings-viewport">
        <DialogPanel className="settings-panel">
          <header className="settings-head">
            <div>
              <p className="step-label">Workspace</p>
              <DialogTitle className="settings-title">Settings</DialogTitle>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={closeSettings}
              aria-label="Close settings"
            >
              <Icon glyph={Xmark} />
            </button>
          </header>

          <nav className="settings-tabs" aria-label="Settings sections">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`settings-tab${tab === item.id ? ' is-active' : ''}`}
                aria-pressed={tab === item.id}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div
            className="settings-body"
            role="region"
            aria-label={`${active.label} settings`}
          >
            <ActiveSection />
          </div>

          {error && (
            <p className="inline-error settings-error" role="alert">
              {error}
            </p>
          )}

          <footer className="settings-foot">
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              Export settings
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => fileRef.current?.click()}
            >
              Import settings
            </button>
            <button type="button" className="btn btn-danger-ghost" onClick={handleReset}>
              Reset
            </button>
            <input
              ref={fileRef}
              id="settings-import"
              type="file"
              accept="application/json,.json"
              className="visually-hidden"
              onChange={handleImport}
              tabIndex={-1}
              aria-hidden="true"
            />
          </footer>
        </DialogPanel>
      </div>
    </Dialog>
  );
}
