import React from 'react';
import { STORAGE_KEY, LEGACY_STORE_KEY, LEGACY_THEME_KEY } from '../../lib/preferences';
import { ONBOARDING_KEY } from '../../lib/onboarding';
import { PRESETS_KEY } from '../../lib/presets';

function clearLocalData() {
  if (!window.confirm('Delete all locally stored settings, presets and logos?')) {
    return;
  }
  try {
    [
      STORAGE_KEY,
      PRESETS_KEY,
      ONBOARDING_KEY,
      LEGACY_THEME_KEY,
      LEGACY_STORE_KEY,
    ].forEach((key) => window.localStorage.removeItem(key));
  } catch {
    /* storage unavailable */
  }
  window.location.reload();
}

export default function PrivacySection() {
  return (
    <div className="settings-section">
      <p className="settings-copy">
        ScriptMerge runs entirely in your browser. Uploaded files are parsed
        locally and never sent anywhere, and no telemetry is collected.
      </p>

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
