import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import { Field, SegmentedControl, Switch } from '../ui/SettingsControls';

const FONT_SIZES = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
];

const TAB_WIDTHS = [
  { value: 2, label: '2' },
  { value: 4, label: '4' },
  { value: 8, label: '8' },
];

export default function EditorSection() {
  const editor = useAppStore((s) => s.preferences.editor);
  const update = useAppStore((s) => s.updateEditor);

  return (
    <div className="settings-section">
      <Field label="Code font size">
        <SegmentedControl
          label="Code font size"
          value={editor.fontSize}
          onChange={(fontSize) => update({ fontSize })}
          options={FONT_SIZES}
        />
      </Field>

      <Field label="Tab width">
        <SegmentedControl
          label="Tab width"
          value={editor.tabWidth}
          onChange={(tabWidth) => update({ tabWidth })}
          options={TAB_WIDTHS}
        />
      </Field>

      <Switch
        id="editor-line-numbers"
        label="Line numbers"
        description="Show gutter numbers in the bundle panel"
        checked={editor.lineNumbers}
        onChange={(lineNumbers) => update({ lineNumbers })}
      />

      <Switch
        id="editor-word-wrap"
        label="Word wrap"
        description="Wrap long lines instead of scrolling horizontally"
        checked={editor.wordWrap}
        onChange={(wordWrap) => update({ wordWrap })}
      />
    </div>
  );
}
