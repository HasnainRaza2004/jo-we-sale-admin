import React from 'react';
import FormField from './FormField';

/**
 * Text / number / email / tel input with label.
 *
 * Any standard <input> prop (type, value, onChange, placeholder, inputMode,
 * pattern, maxLength, autoComplete, required, disabled, min, max, step, etc.)
 * is forwarded directly to the <input>.
 *
 * Props:
 * - label: node. Label text.
 * - id: string. Input id (falls back to `name`).
 * - name: string. Form field name.
 * - required: bool. Shows asterisk on label and sets `required` on input.
 * - error: string. Optional inline error message.
 * - className: string. Extra class for the .form-group wrapper.
 */
export default function FormInput({
  label,
  id,
  name,
  required = false,
  error,
  className,
  type = 'text',
  ...rest
}) {
  const inputId = id || name;
  return (
    <FormField label={label} htmlFor={inputId} required={required} error={error} className={className}>
      <input id={inputId} name={name} type={type} required={required} {...rest} />
    </FormField>
  );
}
