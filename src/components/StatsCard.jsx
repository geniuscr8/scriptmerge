import React from 'react';
import { Box, Code, ExternalLink, File, FileCode } from 'meteor-icons';
import Icon from './Icon';
import { byteLength, formatBytes } from '../lib/format';

export default function StatsCard({ files, scripts, mergedScript }) {
  const inline = scripts.filter((s) => !s.isExternal).length;

  const items = [
    { label: 'Files', value: files.length, icon: File },
    { label: 'Scripts', value: scripts.length, icon: Code },
    { label: 'Inline', value: inline, icon: FileCode },
    { label: 'External', value: scripts.length - inline, icon: ExternalLink },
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
