import React from 'react';
import { Box, Code, ExternalLink, File, FileCode } from 'meteor-icons';
import Icon from './Icon';
import { byteLength, formatBytes } from '../lib/format';
import { countScripts } from '../lib/scripts';

export default function StatsCard({ files, scripts, mergedScript }) {
  const counts = countScripts(scripts);

  const items = [
    { label: 'Files', value: files.length, icon: File },
    { label: 'Scripts', value: counts.total, icon: Code },
    { label: 'Inline', value: counts.inline, icon: FileCode },
    { label: 'External', value: counts.external, icon: ExternalLink },
    { label: 'Bundle', value: formatBytes(byteLength(mergedScript)), icon: Box },
  ];

  return (
    <dl className="stat-grid" aria-label="Session summary">
      {items.map((item, index) => (
        <div
          className="stat-card"
          key={item.label}
          style={{ animationDelay: `${index * 40}ms` }}
        >
          <span className="stat-icon" aria-hidden="true">
            <Icon glyph={item.icon} />
          </span>
          <span className="stat-body">
            <dt className="stat-label">{item.label}</dt>
            <dd className="stat-value" key={item.value}>
              {item.value}
            </dd>
          </span>
        </div>
      ))}
    </dl>
  );
}
