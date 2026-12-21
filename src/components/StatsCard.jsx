import React from 'react';
import { byteLength, formatBytes } from '../lib/format';

export default function StatsCard({ files, scripts, mergedScript }) {
  const inline = scripts.filter((s) => !s.isExternal).length;

  const items = [
    { label: 'Files', value: files.length },
    { label: 'Scripts', value: scripts.length },
    { label: 'Inline', value: inline },
    { label: 'External', value: scripts.length - inline },
    { label: 'Bundle', value: formatBytes(byteLength(mergedScript)) },
  ];

  return (
    <dl className="stat-strip" aria-label="Session summary">
      {items.map((item) => (
        <div className="stat" key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
