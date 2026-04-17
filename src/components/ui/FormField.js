import React from 'react';

/**
 * Generic form field wrapper. Renders a label (or legend span) above arbitrary children,
 * inside the shared `.form-group` layout.
 *
 * Props:
 * - label: node. The visible label text. Omit or pass null for a bare slot.
 * - htmlFor: string. Associates the <label> with an input id.
 * - legend: bool. If true, renders the label as <span class="form-group__legend">
 *   (used for groups of controls like radios / star ratings).
 * - required: bool. Appends a red asterisk to the label.
 * - error: string. Optional inline error text shown below the field.
 * - className: string. Extra classes for the wrapper.
 * - children: node. The actual control(s).
 */
export default function FormField({
  label,
  htmlFor,
  legend = false,
  required = false,
  error,
  className = '',
  children,
}) {
  const labelNode = label ? (
    legend ? (
      <span className="form-group__legend">
        {label}
        {required && <span className="form-field__required"> *</span>}
      </span>
    ) : (
      <label htmlFor={htmlFor}>
        {label}
        {required && <span className="form-field__required"> *</span>}
      </label>
    )
  ) : null;

  return (
    <div className={`form-group ${className}`.trim()}>
      {labelNode}
      {children}
      {error && <span className="form-field__error">{error}</span>}
    </div>
  );
}
