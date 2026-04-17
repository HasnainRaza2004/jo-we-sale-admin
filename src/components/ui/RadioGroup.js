import React from 'react';
import FormField from './FormField';

/**
 * Horizontal radio group using the shared `.status-radio-row` design.
 * Perfect for Active/Inactive toggles, Yes/No choices, etc.
 *
 * Props:
 * - label: node. Label text (rendered as a <span class="form-group__legend">).
 * - name: string. Shared name for the grouped <input type="radio">.
 * - value: any. Currently selected value (matched by `Object.is`).
 * - onChange: (nextValue) => void. Called with the option's raw value.
 * - options: Array<{ value: any, label: string, disabled?: bool }>.
 *   Values can be boolean / number / string — compared strictly.
 * - ariaLabel: string. aria-label for the radiogroup container.
 * - required, error, className — FormField passthroughs.
 */
export default function RadioGroup({
  label,
  name,
  value,
  onChange,
  options = [],
  ariaLabel,
  required = false,
  error,
  className,
}) {
  return (
    <FormField label={label} legend required={required} error={error} className={className}>
      <div className="status-radio-row" role="radiogroup" aria-label={ariaLabel || label}>
        {options.map((opt) => {
          const key = String(opt.value);
          return (
            <label key={key} className="status-radio">
              <input
                type="radio"
                name={name}
                checked={value === opt.value}
                disabled={opt.disabled}
                onChange={() => onChange(opt.value)}
              />
              <span>{opt.label}</span>
            </label>
          );
        })}
      </div>
    </FormField>
  );
}
