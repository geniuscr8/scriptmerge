import React from 'react';

export function Field({ id, label, hint, children, labelFor }) {
  return (
    <div className="field">
      <div className="field-head">
        {labelFor ? (
          <label className="field-label" htmlFor={labelFor}>
            {label}
          </label>
        ) : (
          <span className="field-label" id={id ? `${id}-label` : undefined}>
            {label}
          </span>
        )}
        {hint && <span className="field-hint">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

export function SegmentedControl({ value, onChange, options, label }) {
  return (
    <div className="seg seg-block" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`seg-btn${value === option.value ? ' is-active' : ''}`}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({ id, checked, onChange, label, description }) {
  return (
    <div className="switch-row">
      <div className="switch-copy">
        <span className="switch-label" id={`${id}-label`}>
          {label}
        </span>
        {description && <span className="switch-desc">{description}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label`}
        className={`switch${checked ? ' is-on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="switch-thumb" aria-hidden="true" />
      </button>
    </div>
  );
}

export function RangeField({
  id,
  label,
  hint,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  onChange,
}) {
  return (
    <Field id={id} label={label} hint={hint} labelFor={id}>
      <div className="range-row">
        <input
          id={id}
          className="range"
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <output className="range-value" htmlFor={id}>
          {value}
          {suffix}
        </output>
      </div>
    </Field>
  );
}

export function TextField({ id, label, hint, value, placeholder, onChange }) {
  return (
    <Field id={id} label={label} hint={hint} labelFor={id}>
      <input
        id={id}
        className="text-input"
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

export function TextAreaField({
  id,
  label,
  hint,
  value,
  placeholder,
  rows = 4,
  mono = false,
  onChange,
}) {
  return (
    <Field id={id} label={label} hint={hint} labelFor={id}>
      <textarea
        id={id}
        className={`text-input text-area${mono ? ' is-mono' : ''}`}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}
