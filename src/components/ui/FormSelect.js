import React from 'react';
import FormField from './FormField';

/**
 * Styled <select> matching the shared input design.
 *
 * Props:
 * - label, id, name, required, error, className — same contract as FormInput.
 * - value, onChange, disabled, placeholder — passthrough to the native select.
 * - options: Array<{ value: string|number, label: string, disabled?: bool }>.
 *   Rendered as <option>s below the placeholder row.
 * - placeholder: string. Text for the initial empty option (value="").
 *   Pass `null` to skip it entirely.
 */
export default function FormSelect({
  label,
  id,
  name,
  required = false,
  error,
  className,
  value,
  onChange,
  disabled = false,
  placeholder = 'Select…',
  options = [],
  children,
  ...rest
}) {
  const inputId = id || name;
  return (
    <FormField label={label} htmlFor={inputId} required={required} error={error} className={className}>
      <select
        id={inputId}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        required={required}
        {...rest}
      >
        {placeholder !== null && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={String(opt.value)} value={String(opt.value)} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
        {children}
      </select>
    </FormField>
  );
}
