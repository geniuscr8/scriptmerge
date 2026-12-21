import React, { useRef, useState } from 'react';
import { BoxArchive, Check, Trash } from 'meteor-icons';
import Icon from '../Icon';
import { useAppStore } from '../../store/useAppStore';
import { createPreset, parsePresetFile, presetToFile } from '../../lib/presets';
import { downloadText } from '../../lib/download';

export default function PresetsBlock() {
  const presets = useAppStore((s) => s.presets);
  const savePreset = useAppStore((s) => s.savePreset);
  const applyPreset = useAppStore((s) => s.applyPreset);
  const deletePreset = useAppStore((s) => s.deletePreset);
  const addPreset = useAppStore((s) => s.addPreset);
  const preferences = useAppStore((s) => s.preferences);

  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Give the preset a name first.');
      return;
    }
    savePreset(trimmed);
    setName('');
    setError('');
  };

  const handleExport = (preset) => {
    const slug =
      preset.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'preset';
    downloadText(presetToFile(preset), `${slug}.preset.json`);
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const parsed = parsePresetFile(await file.text());
      addPreset(createPreset(parsed.name, parsed.preferences));
      setError('');
    } catch (importError) {
      setError(importError.message || 'Could not import that preset.');
    }
  };

  return (
    <div className="preset-block">
      <div className="field-head">
        <span className="field-label">Presets</span>
        <span className="field-hint">
          Bundles of appearance, editor, merge and org settings
        </span>
      </div>

      {presets.length > 0 && (
        <ul className="preset-list" aria-label="Saved presets">
          {presets.map((preset) => (
            <li key={preset.id} className="preset-row">
              <button
                type="button"
                className="preset-apply"
                onClick={() => applyPreset(preset.id)}
                title={`Apply ${preset.name}`}
              >
                <Icon glyph={Check} />
                {preset.name}
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => handleExport(preset)}
                aria-label={`Export ${preset.name}`}
                title="Export preset"
              >
                <Icon glyph={BoxArchive} />
              </button>
              <button
                type="button"
                className="icon-btn is-danger"
                onClick={() => deletePreset(preset.id)}
                aria-label={`Delete ${preset.name}`}
                title="Delete preset"
              >
                <Icon glyph={Trash} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="preset-actions">
        <input
          className="text-input"
          id="preset-name"
          type="text"
          value={name}
          placeholder="New preset name"
          aria-label="New preset name"
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') handleSave();
          }}
        />
        <button type="button" className="btn btn-secondary" onClick={handleSave}>
          Save current
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => fileRef.current?.click()}
        >
          Import
        </button>
        <input
          ref={fileRef}
          id="preset-import"
          type="file"
          accept="application/json,.json"
          className="visually-hidden"
          onChange={handleImport}
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>

      {error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}

      <p className="preset-note">
        Current accent: <code>{preferences.appearance.accent}</code> · theme:{' '}
        <code>{preferences.appearance.theme}</code>
      </p>
    </div>
  );
}
