import React, { useRef, useState } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { Field, TextField } from '../ui/SettingsControls';

const MAX_LOGO_BYTES = 256 * 1024;
const LOGO_TYPES = 'image/png,image/svg+xml,image/jpeg,image/webp';
const ALLOWED_LOGO_TYPES = new Set(LOGO_TYPES.split(','));

export default function OrganizationSection() {
  const org = useAppStore((s) => s.preferences.org);
  const update = useAppStore((s) => s.updateOrg);
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const handleLogo = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const hasAllowedType =
      ALLOWED_LOGO_TYPES.has(file.type) ||
      (!file.type && /\.(png|svg|jpe?g|webp)$/i.test(file.name));
    if (!hasAllowedType) {
      setError('Logo must be a PNG, SVG, JPEG or WebP image.');
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setError('Logo must be 256 KB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      update({ logo: String(reader.result ?? '') });
      setError('');
    });
    reader.addEventListener('error', () => setError("Couldn't read that image."));
    reader.readAsDataURL(file);
  };

  return (
    <div className="settings-section">
      <p className="settings-copy">
        Organization details are stored on this device only. The name appears
        in the footer and bundle header, and the license is added to every
        merged bundle.
      </p>

      <TextField
        id="org-name"
        label="Organization name"
        hint="Shown in the footer"
        value={org.name}
        placeholder="Acme Engineering"
        onChange={(name) => update({ name })}
      />

      <TextField
        id="org-license"
        label="License header"
        hint="Added above every merged bundle"
        value={org.license}
        placeholder="© 2026 Acme Corp. All rights reserved."
        onChange={(license) => update({ license })}
      />

      <Field label="Logo" hint="PNG, SVG, JPEG or WebP · max 256 KB">
        <div className="logo-row">
          {org.logo ? (
            <img className="org-logo" src={org.logo} alt="Organization logo" />
          ) : (
            <span className="org-logo is-empty" aria-hidden="true">
              None
            </span>
          )}
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fileRef.current?.click()}
          >
            Upload logo
          </button>
          {org.logo && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => update({ logo: '' })}
            >
              Remove
            </button>
          )}
          <input
            ref={fileRef}
            id="org-logo-upload"
            type="file"
            name="org-logo"
            accept={LOGO_TYPES}
            className="visually-hidden"
            onChange={handleLogo}
            tabIndex={-1}
            aria-hidden="true"
          />
        </div>
      </Field>

      {error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
