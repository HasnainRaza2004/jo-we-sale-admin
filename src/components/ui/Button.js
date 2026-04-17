import React from 'react';
import { Loader } from 'lucide-react';

/**
 * Unified button used across pages & modals.
 *
 * Props:
 * - variant: 'primary' | 'secondary' | 'danger'. Visual style. Default 'primary'.
 * - size: 'sm' | 'md'. Padding/font scale. Default 'md'.
 * - type: 'button' | 'submit' | 'reset'. Default 'button'.
 * - loading: bool. Disables the button and replaces leading content with a spinner.
 * - disabled: bool.
 * - icon: ReactNode. Optional icon rendered before the label when not loading.
 * - iconRight: ReactNode. Optional icon rendered after the label.
 * - fullWidth: bool. Stretches the button to 100% width.
 * - className: string. Extra classes.
 * - children: node. Button label.
 *
 * All other props are forwarded to the native <button>.
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  icon,
  iconRight,
  fullWidth = false,
  className = '',
  children,
  ...rest
}) {
  const variantClass = `btn-${variant}`;
  const sizeClass = size === 'sm' ? 'btn-sm' : '';
  const block = fullWidth ? 'btn-block' : '';
  const classes = ['btn', variantClass, sizeClass, block, className].filter(Boolean).join(' ');

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...rest}>
      {loading ? <Loader className="spin btn__spinner" size={16} aria-hidden /> : icon}
      {children}
      {!loading && iconRight}
    </button>
  );
}
