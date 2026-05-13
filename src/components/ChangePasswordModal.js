import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import apiClient from '../config/api';
import { API_ENDPOINTS } from '../config/constants';
import { useToast } from './ToastProvider';
import { Button, FormInput } from './ui';
import './ChangePasswordModal.css';

const emptyForm = {
  userName: '',
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export default function ChangePasswordModal({
  open,
  onClose,
  initialUserName = '',
  accountLabel = 'account',
  userNameReadOnly = false,
  oldPasswordRequired = true,
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm({ ...emptyForm, userName: initialUserName || '' });
    setError('');
    setSubmitting(false);
    setShowPasswords(false);
  }, [initialUserName, open]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const userName = form.userName.trim();
    if (!userName || !form.newPassword || (oldPasswordRequired && !form.oldPassword)) {
      setError(
        oldPasswordRequired
          ? 'Username, old password, and new password are required.'
          : 'Username and new password are required.',
      );
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await apiClient.post(API_ENDPOINTS.CHANGE_PASSWORD, {
        userName,
        oldPassword: form.oldPassword,
        newPassword: form.newPassword,
      });

      showToast(data?.message || 'Password changed successfully.', 'success');
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to change password.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cp-modal-overlay" onClick={() => !submitting && onClose()}>
      <div className="cp-modal" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <div className="cp-modal__header">
            <div>
              <h2>Change Password</h2>
              <p>Update the password for {accountLabel}.</p>
            </div>
            <button type="button" className="cp-modal__close" disabled={submitting} onClick={onClose}>
              <X size={20} />
            </button>
          </div>

          <div className="cp-modal__body">
            {error && <div className="cp-modal__error">{error}</div>}

            <FormInput
              label="Username"
              name="userName"
              value={form.userName}
              onChange={handleChange}
              placeholder="Enter username"
              required
              disabled={submitting || userNameReadOnly}
              autoComplete="username"
            />

            <FormInput
              label="Old password"
              name="oldPassword"
              type={showPasswords ? 'text' : 'password'}
              value={form.oldPassword}
              onChange={handleChange}
              placeholder={oldPasswordRequired ? 'Enter old password' : 'Enter old password if required'}
              required={oldPasswordRequired}
              disabled={submitting}
              autoComplete="current-password"
            />

            <FormInput
              label="New password"
              name="newPassword"
              type={showPasswords ? 'text' : 'password'}
              value={form.newPassword}
              onChange={handleChange}
              placeholder="Enter new password"
              required
              disabled={submitting}
              autoComplete="new-password"
            />

            <FormInput
              label="Confirm new password"
              name="confirmPassword"
              type={showPasswords ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm new password"
              required
              disabled={submitting}
              autoComplete="new-password"
            />

            <button
              type="button"
              className="cp-modal__toggle"
              disabled={submitting}
              onClick={() => setShowPasswords((show) => !show)}
            >
              {showPasswords ? <EyeOff size={16} /> : <Eye size={16} />}
              {showPasswords ? 'Hide passwords' : 'Show passwords'}
            </button>
          </div>

          <div className="cp-modal__footer">
            <Button variant="secondary" disabled={submitting} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting} icon={<KeyRound size={16} />}>
              Change password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
