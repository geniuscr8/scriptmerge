import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { ACCENT_PRESETS } from '../../lib/preferences';
import { Field, RangeField, SegmentedControl } from '../ui/SettingsControls';
import PresetsBlock from './PresetsBlock';

const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

const DENSITIES = [
  { value: 'comfortable', label: 'Comfortable' },
  { value: 'compact', label: 'Compact' },
];

const RADII = [
  { value: 'sharp', label: 'Sharp' },
  { value: 'default', label: 'Default' },
  { value: 'round', label: 'Round' },
];

const MOTIONS = [
  { value: 'full', label: 'Full' },
  { value: 'reduced', label: 'Reduced' },
  { value: 'off', label: 'Off' },
];

const CONTRASTS = [
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
];

export default function AppearanceSection() {
  const appearance = useAppStore((s) => s.preferences.appearance);
  const update = useAppStore((s) => s.updateAppearance);
  const isCustomAccent = appearance.accent.startsWith('#');
  // <input type="color"> requires a 6-digit hex value.
  const customAccentValue =
    isCustomAccent && appearance.accent.length === 4
      ? `#${appearance.accent
          .slice(1)
          .split('')
          .map((char) => char + char)
          .join('')}`
      : isCustomAccent
        ? appearance.accent
        : '#22c55e';

  return (
    <div className="settings-section">
      <PresetsBlock />

      <Field label="Theme">
        <SegmentedControl
          label="Theme"
          value={appearance.theme}
          onChange={(theme) => update({ theme })}
          options={THEMES}
        />
      </Field>

      <Field label="Accent color" hint="Buttons, links and brand">
        <div className="swatch-row" role="group" aria-label="Accent color">
          {ACCENT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`swatch${
                appearance.accent === preset.id ? ' is-active' : ''
              }`}
              data-preset={preset.id}
              aria-label={preset.label}
              aria-pressed={appearance.accent === preset.id}
              title={preset.label}
              onClick={() => update({ accent: preset.id })}
            />
          ))}
          <label
            className={`swatch swatch-custom${
              isCustomAccent ? ' is-active' : ''
            }`}
            title="Custom color"
          >
            <input
              type="color"
              name="custom-accent"
              value={customAccentValue}
              aria-label="Custom accent color"
              onChange={(event) => update({ accent: event.target.value })}
            />
          </label>
        </div>
      </Field>

      <Field label="Density">
        <SegmentedControl
          label="Density"
          value={appearance.density}
          onChange={(density) => update({ density })}
          options={DENSITIES}
        />
      </Field>

      <Field label="Corner radius">
        <SegmentedControl
          label="Corner radius"
          value={appearance.radius}
          onChange={(radius) => update({ radius })}
          options={RADII}
        />
      </Field>

      <RangeField
        id="font-scale"
        label="Text size"
        hint="Scales base text"
        value={appearance.fontScale}
        min={90}
        max={115}
        step={5}
        suffix="%"
        onChange={(fontScale) => update({ fontScale })}
      />

      <Field label="Motion">
        <SegmentedControl
          label="Motion"
          value={appearance.motion}
          onChange={(motion) => update({ motion })}
          options={MOTIONS}
        />
      </Field>

      <Field label="Contrast">
        <SegmentedControl
          label="Contrast"
          value={appearance.contrast}
          onChange={(contrast) => update({ contrast })}
          options={CONTRASTS}
        />
      </Field>
    </div>
  );
}
