import React from 'react';

/**
 * Grid wrapper for form fields.
 *
 * Props:
 * - cols: 1 | 2 | 3. Column count (defaults to 2). `1` renders children without the grid.
 * - className: string. Extra classes.
 * - children: node.
 */
export default function FormRow({ cols = 2, className = '', children }) {
  if (cols === 1) {
    return <>{children}</>;
  }
  const extra = cols === 3 ? 'form-row--3' : '';
  return <div className={`form-row ${extra} ${className}`.trim()}>{children}</div>;
}
