import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { STORAGE_KEY, LEGACY_STORE_KEY, LEGACY_THEME_KEY } from '../../lib/preferences';
import { PRESETS_KEY } from '../../lib/presets';
import { Switch } from '../ui/SettingsControls';

export default function PrivacySection() {
  const privacy = useAppStore((s) => s.preferences.privacy);
  const update = useAppStore((s) => s.updatePrivacy);

  const clearLocalData = () => {
    if (!window.confirm('Delete all locally stored settings, presets and logos?')) {
      return;
    }
    try {
      [STORAGE_KEY, PRESETS_KEY, LEGACY_THEME_KEY, LEGACY_STORE_KEY].forEach(
        (key) => window.localStorage.removeItem(key),
      );
    } catch {
      /* storage unavailable */
    }
    indexedDB?.deleteDatabase?.('scriptmerge');
    window.location.reload();
  };

  return (
    <div className="settings-section">
      <p className="settings-copy">
        ScriptMerge runs entirely in your browser. Uploaded files are parsed
        locally and never sent anywhere.
      </p>

      <Switch
        id="privacy-telemetry"
        label="Anonymous usage telemetry"
        description="Off by default. No telemetry is sent in this build."
        checked={privacy.telemetry}
        onChange={(telemetry) => update({ telemetry })}
      />

      <div className="privacy-row">
        <div>
          <span className="switch-label">Local data</span>
          <span className="switch-desc">
            Settings, presets and organization branding on this device
          </span>
        </div>
        <button
          type="button"
          className="btn btn-danger-ghost"
          onClick={clearLocalData}
        >
          Clear local data
        </button>
      </div>
    </div>
  );
}
