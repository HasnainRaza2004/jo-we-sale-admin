import React, { useState } from 'react';
import {
  Save,
  Globe,
  Bell,
  Shield,
  CreditCard,
  Palette,
  Upload
} from 'lucide-react';
import ChangePasswordModal from '../components/ChangePasswordModal';
import { useAuth } from '../hooks/useAuth';
import './Settings.css';

const Settings = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('general');
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [settings, setSettings] = useState({
    siteName: 'Jo-We-Sale',
    siteDescription: 'Your one-stop marketplace for all products',
    supportEmail: 'support@jo-we-sale.com',
    contactPhone: '+27 800 123 456',
    currency: 'ZAR',
    timezone: 'Africa/Johannesburg',
    emailNotifications: true,
    pushNotifications: true,
    orderNotifications: true,
    marketingEmails: false,
    twoFactorAuth: false,
    sessionTimeout: '30',
    primaryColor: '#b8860b',
    darkMode: false,
  });

  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    // Save settings to API
    alert('Settings saved successfully!');
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Globe },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  return (
    <div className="settings-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your admin panel settings</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave}>
          <Save size={18} />
          Save Changes
        </button>
      </div>

      <div className="settings-container">
        {/* Tabs Navigation */}
        <div className="settings-tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="settings-content">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="settings-section">
              <h2>General Settings</h2>
              <p className="section-desc">Configure basic site information</p>

              <div className="settings-form">
                <div className="form-group">
                  <label>Site Name</label>
                  <input
                    type="text"
                    value={settings.siteName}
                    onChange={(e) => handleChange('siteName', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Site Description</label>
                  <textarea
                    rows="3"
                    value={settings.siteDescription}
                    onChange={(e) => handleChange('siteDescription', e.target.value)}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Support Email</label>
                    <input
                      type="email"
                      value={settings.supportEmail}
                      onChange={(e) => handleChange('supportEmail', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Contact Phone</label>
                    <input
                      type="tel"
                      value={settings.contactPhone}
                      onChange={(e) => handleChange('contactPhone', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Currency</label>
                    <select
                      value={settings.currency}
                      onChange={(e) => handleChange('currency', e.target.value)}
                    >
                      <option value="ZAR">South African Rand (ZAR)</option>
                      <option value="USD">US Dollar (USD)</option>
                      <option value="EUR">Euro (EUR)</option>
                      <option value="GBP">British Pound (GBP)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Timezone</label>
                    <select
                      value={settings.timezone}
                      onChange={(e) => handleChange('timezone', e.target.value)}
                    >
                      <option value="Africa/Johannesburg">Africa/Johannesburg</option>
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">America/New_York</option>
                      <option value="Europe/London">Europe/London</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Site Logo</label>
                  <div className="image-upload">
                    <Upload size={24} />
                    <span>Click to upload logo</span>
                    <span className="upload-hint">PNG, JPG up to 2MB</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notification Settings */}
          {activeTab === 'notifications' && (
            <div className="settings-section">
              <h2>Notification Settings</h2>
              <p className="section-desc">Manage your notification preferences</p>

              <div className="settings-form">
                <div className="toggle-group">
                  <div className="toggle-item">
                    <div className="toggle-info">
                      <span className="toggle-label">Email Notifications</span>
                      <span className="toggle-desc">Receive notifications via email</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={settings.emailNotifications}
                        onChange={(e) => handleChange('emailNotifications', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="toggle-item">
                    <div className="toggle-info">
                      <span className="toggle-label">Push Notifications</span>
                      <span className="toggle-desc">Receive push notifications in browser</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={settings.pushNotifications}
                        onChange={(e) => handleChange('pushNotifications', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="toggle-item">
                    <div className="toggle-info">
                      <span className="toggle-label">Order Notifications</span>
                      <span className="toggle-desc">Get notified about new orders</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={settings.orderNotifications}
                        onChange={(e) => handleChange('orderNotifications', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>

                  <div className="toggle-item">
                    <div className="toggle-info">
                      <span className="toggle-label">Marketing Emails</span>
                      <span className="toggle-desc">Receive marketing and promotional emails</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={settings.marketingEmails}
                        onChange={(e) => handleChange('marketingEmails', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <div className="settings-section">
              <h2>Security Settings</h2>
              <p className="section-desc">Configure security options</p>

              <div className="settings-form">
                <div className="toggle-group">
                  <div className="toggle-item">
                    <div className="toggle-info">
                      <span className="toggle-label">Two-Factor Authentication</span>
                      <span className="toggle-desc">Add an extra layer of security to your account</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={settings.twoFactorAuth}
                        onChange={(e) => handleChange('twoFactorAuth', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>

                <div className="form-group">
                  <label>Session Timeout (minutes)</label>
                  <select
                    value={settings.sessionTimeout}
                    onChange={(e) => handleChange('sessionTimeout', e.target.value)}
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="60">1 hour</option>
                    <option value="120">2 hours</option>
                    <option value="480">8 hours</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Change Password</label>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowChangePassword(true)}
                  >
                    Change Password
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Payment Settings */}
          {activeTab === 'payments' && (
            <div className="settings-section">
              <h2>Payment Settings</h2>
              <p className="section-desc">Configure payment gateway options</p>

              <div className="settings-form">
                <div className="payment-methods">
                  <div className="payment-card">
                    <div className="payment-header">
                      <span className="payment-name">Stripe</span>
                      <span className="payment-status connected">Connected</span>
                    </div>
                    <p className="payment-desc">Accept credit card payments via Stripe</p>
                    <button className="btn btn-secondary btn-sm">Configure</button>
                  </div>

                  <div className="payment-card">
                    <div className="payment-header">
                      <span className="payment-name">PayPal</span>
                      <span className="payment-status disconnected">Not Connected</span>
                    </div>
                    <p className="payment-desc">Accept payments via PayPal</p>
                    <button className="btn btn-primary btn-sm">Connect</button>
                  </div>

                  <div className="payment-card">
                    <div className="payment-header">
                      <span className="payment-name">PayFast</span>
                      <span className="payment-status connected">Connected</span>
                    </div>
                    <p className="payment-desc">South African payment gateway</p>
                    <button className="btn btn-secondary btn-sm">Configure</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Appearance Settings */}
          {activeTab === 'appearance' && (
            <div className="settings-section">
              <h2>Appearance Settings</h2>
              <p className="section-desc">Customize the look and feel</p>

              <div className="settings-form">
                <div className="form-group">
                  <label>Primary Color</label>
                  <div className="color-picker">
                    <input
                      type="color"
                      value={settings.primaryColor}
                      onChange={(e) => handleChange('primaryColor', e.target.value)}
                    />
                    <span>{settings.primaryColor}</span>
                  </div>
                </div>

                <div className="toggle-group">
                  <div className="toggle-item">
                    <div className="toggle-info">
                      <span className="toggle-label">Dark Mode</span>
                      <span className="toggle-desc">Use dark theme for the admin panel</span>
                    </div>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={settings.darkMode}
                        onChange={(e) => handleChange('darkMode', e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <ChangePasswordModal
        open={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        initialUserName={user?.userName || ''}
        accountLabel="your account"
        userNameReadOnly
      />
    </div>
  );
};

export default Settings;
