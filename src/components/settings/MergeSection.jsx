import React from 'react';
import { useAppStore } from '../../store/useAppStore';
import {
  Field,
  SegmentedControl,
  Switch,
  TextAreaField,
} from '../ui/SettingsControls';

const SEPARATORS = [
  { value: '\n\n', label: 'Blank line' },
  { value: '\n', label: 'New line' },
  { value: '\n\n/* ---------- */\n\n', label: 'Divider' },
];

const SORT_OPTIONS = [
  { value: 'order', label: 'Upload order' },
  { value: 'file', label: 'File name' },
  { value: 'size', label: 'Size' },
];

const WRAPPERS = [
  { value: 'classic', label: 'Classic' },
  { value: 'iife', label: 'IIFE' },
  { value: 'esm', label: 'ESM' },
];

export default function MergeSection() {
  const merge = useAppStore((s) => s.preferences.merge);
  const update = useAppStore((s) => s.updateMerge);

  return (
    <div className="settings-section">
      <Switch
        id="merge-header"
        label="Bundle header"
        description="Comment banner at the top of the merged file"
        checked={merge.addHeader}
        onChange={(addHeader) => update({ addHeader })}
      />

      {merge.addHeader && (
        <TextAreaField
          id="merge-header-template"
          label="Header template"
          hint="{scriptCount} {inlineCount} {externalCount} {date} {org}"
          value={merge.headerTemplate}
          rows={5}
          mono
          onChange={(headerTemplate) => update({ headerTemplate })}
        />
      )}

      <Field label="Separator between scripts">
        <SegmentedControl
          label="Separator between scripts"
          value={merge.separator}
          onChange={(separator) => update({ separator })}
          options={SEPARATORS}
        />
      </Field>

      <Field label="Script order">
        <SegmentedControl
          label="Script order"
          value={merge.sortScripts}
          onChange={(sortScripts) => update({ sortScripts })}
          options={SORT_OPTIONS}
        />
      </Field>

      <Field label="Output wrapper">
        <SegmentedControl
          label="Output wrapper"
          value={merge.outputWrapper}
          onChange={(outputWrapper) => update({ outputWrapper })}
          options={WRAPPERS}
        />
      </Field>

      <Switch
        id="merge-group"
        label="Group by file"
        description="Keep scripts from the same upload adjacent"
        checked={merge.groupByFile}
        onChange={(groupByFile) => update({ groupByFile })}
      />

      <Switch
        id="merge-dedupe"
        label="Deduplicate scripts"
        description="Drop identical inline code and repeated external URLs"
        checked={merge.deduplicateScripts}
        onChange={(deduplicateScripts) => update({ deduplicateScripts })}
      />

      <Switch
        id="merge-comments"
        label="Source comments"
        description="Add a file-name comment before each script"
        checked={merge.preserveComments}
        onChange={(preserveComments) => update({ preserveComments })}
      />
    </div>
  );
}
