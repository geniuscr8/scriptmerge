import React from 'react';

// Meteor Icons export icon nodes as [{ tag, attrs, children? }].
// This renders them as a React SVG with the same defaults as Meteor's runtime.
const SVG_DEFAULTS = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

function renderNode(node, key) {
  return React.createElement(
    node.tag,
    { key, ...node.attrs },
    ...(node.children || []).map((child, index) => renderNode(child, index)),
  );
}

export default function Icon({ glyph, className, title, ...rest }) {
  const nodes = Array.isArray(glyph) ? glyph : glyph?.nodes || [];
  return (
    <svg
      {...SVG_DEFAULTS}
      className={className}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      {...rest}
    >
      {title && <title>{title}</title>}
      {nodes.map((node, index) => renderNode(node, index))}
    </svg>
  );
}
