import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  Plus,
  Edit2,
  Mail,
  Phone,
  Download,
  X,
  KeyRound,
  UserCheck,
  UserX,
  Loader,
} from 'lucide-react';
import PhoneInput from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import './Users.css';
import apiClient from '../config/api';
import { DEFAULT_PHONE_COUNTRY, toInternationalE164 } from '../utils/phoneInternational';
import { API_ENDPOINTS } from '../config/constants';
import { getCurrentUserId } from '../utils/currentUser';
import { useAuth } from '../hooks/useAuth';
import { isShopAdmin } from '../utils/roles';
import { useToast } from '../components/ToastProvider';
import ChangePasswordModal from '../components/ChangePasswordModal';
import { PaginationBar } from '../components/PaginationBar';
import StarRatingInput from '../components/StarRatingInput';
import { Button, FormField, FormInput, FormRow, FormSelect, RadioGroup } from '../components/ui';

const STATUS_OPTIONS = [
  { value: true, label: 'Active' },
  { value: false, label: 'Inactive' },
];

const parseCustomerList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

const shopkeeperKey = (s) => Number(s.shopkeeperId ?? s.id) || 0;
const shopDisplayName = (s) => (s.businessName || s.name || 'Unnamed shop').trim() || 'Unnamed shop';

const customerRowId = (c) => Number(c.customerId ?? c.id) || 0;
const customerUserName = (c) =>
  c.userName ?? c.username ?? c.customerUserName ?? c.customerCode ?? c.custAccountCode ?? '';

const isActiveCustomer = (c) => c.status !== false && c.status !== 'false';

const EMPTY_FORM = {
  customerId: 0,
  shopkeeperId: '',
  customerCode: '',
  custName: '',
  custAccountCode: '',
  address: '',
  ntn: '',
  cnic: '',
  phoneNo: '',
  mobileNo: '',
  email: '',
  latitude: '',
  longitude: '',
  ratingId: '',
  status: true,
  paymentTermId: '',
  discount: '',
};

const rowToForm = (c) => ({
  customerId: customerRowId(c),
  shopkeeperId: c.shopkeeperId != null && c.shopkeeperId !== '' ? String(c.shopkeeperId) : '',
  customerCode: c.customerCode ?? '',
  custName: c.custName ?? c.name ?? '',
  custAccountCode: c.custAccountCode ?? '',
  address: c.address ?? '',
  ntn: String(c.ntn ?? '').replace(/\D/g, ''),
  cnic: String(c.cnic ?? '').replace(/\D/g, ''),
  phoneNo: c.phoneNo ?? '',
  mobileNo: c.mobileNo ?? '',
  email: c.email ?? '',
  latitude: c.latitude != null && c.latitude !== '' ? String(c.latitude) : '',
  longitude: c.longitude != null && c.longitude !== '' ? String(c.longitude) : '',
  ratingId: c.ratingId != null ? String(c.ratingId) : '',
  status: isActiveCustomer(c),
  paymentTermId: c.paymentTermId != null ? String(c.paymentTermId) : '',
  discount: c.discount != null && c.discount !== '' ? String(c.discount) : '',
});

const buildPayloadFromForm = (formData) => ({
  customerId: Number(formData.customerId) || 0,
  customerCode: formData.customerCode,
  custName: formData.custName,
  custAccountCode: formData.custAccountCode,
  address: formData.address,
  ntn: formData.ntn,
  cnic: formData.cnic,
  phoneNo: toInternationalE164(formData.phoneNo),
  mobileNo: toInternationalE164(formData.mobileNo),
  email: formData.email,
  latitude:
    formData.latitude === '' || formData.latitude === '-' ? 0 : Number(formData.latitude) || 0,
  longitude:
    formData.longitude === '' || formData.longitude === '-' ? 0 : Number(formData.longitude) || 0,
  ratingId: Number(formData.ratingId) || 0,
  status: Boolean(formData.status),
  paymentTermId: Number(formData.paymentTermId) || 0,
  discount:
    formData.discount === '' || formData.discount === '.' ? 0 : Number(formData.discount) || 0,
  userId: getCurrentUserId(),
});

const buildPayloadFromRow = (c, overrides = {}) => ({
  ...buildPayloadFromForm(rowToForm(c)),
  ...overrides,
});

const Users = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [togglingId, setTogglingId] = useState(null);
  const [shops, setShops] = useState([]);
  const [shopsLoading, setShopsLoading] = useState(true);
  const [passwordTarget, setPasswordTarget] = useState(null);
  const itemsPerPage = 5;

  const fetchShops = useCallback(async () => {
    setShopsLoading(true);
    try {
      const { data } = await apiClient.get(API_ENDPOINTS.SHOPKEEPERS);
      setShops(parseCustomerList(data));
    } catch {
      setShops([]);
    } finally {
      setShopsLoading(false);
    }
  }, []);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const currentUserId = getCurrentUserId();
      const endpoint =
        isShopAdmin(user) && currentUserId > 0
          ? API_ENDPOINTS.GET_CUSTOMERS_BY_USER(currentUserId)
          : API_ENDPOINTS.GET_CUSTOMERS;
      const { data } = await apiClient.get(endpoint);
      setCustomers(parseCustomerList(data));
    } catch (e) {
      const msg = e.response?.data?.message || e.message || 'Failed to load customers';
      setListError(msg);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchShops();
    fetchCustomers();
  }, [fetchShops, fetchCustomers]);

  const hasShops = shops.some((s) => shopkeeperKey(s) > 0);

  const filteredCustomers = customers.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    const name = (c.custName ?? c.name ?? '').toLowerCase();
    const code = (c.customerCode ?? '').toLowerCase();
    const acct = (c.custAccountCode ?? '').toLowerCase();
    const mail = (c.email ?? '').toLowerCase();
    const mobile = (c.mobileNo ?? '').toLowerCase();
    const land = (c.phoneNo ?? '').toLowerCase();
    const matchesSearch =
      !q ||
      name.includes(q) ||
      code.includes(q) ||
      acct.includes(q) ||
      mail.includes(q) ||
      mobile.includes(q) ||
      land.includes(q);
    const active = isActiveCustomer(c);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && active) ||
      (statusFilter === 'inactive' && !active);
    return matchesSearch && matchesStatus;
  });

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const openAdd = () => {
    setFormData({ ...EMPTY_FORM });
    setSubmitError(null);
    setShowModal(true);
  };

  const openEdit = (c) => {
    setSubmitError(null);
    setFormData(rowToForm(c));
    setShowModal(true);
  };

  const openChangePassword = (c) => {
    setPasswordTarget({
      userName: customerUserName(c),
      label: `${displayName(c)} customer`,
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleDigitsOnlyChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value.replace(/\D/g, '') }));
  };

  /** Keeps one decimal point and allows trailing "." while typing (e.g. "12." or "-3."). */
  const handleCoordChange = (e) => {
    const { name, value } = e.target;
    let s = value.replace(/[^\d.-]/g, '');
    if (s.startsWith('-')) {
      s = `-${s.slice(1).replace(/-/g, '')}`;
    } else {
      s = s.replace(/-/g, '');
    }
    const firstDot = s.indexOf('.');
    if (firstDot !== -1) {
      s = `${s.slice(0, firstDot + 1)}${s.slice(firstDot + 1).replace(/\./g, '')}`;
    }
    setFormData((prev) => ({ ...prev, [name]: s }));
  };

  const handleUnsignedDecimalChange = (e) => {
    const { name, value } = e.target;
    let s = value.replace(/[^\d.]/g, '');
    const firstDot = s.indexOf('.');
    if (firstDot !== -1) {
      s = `${s.slice(0, firstDot + 1)}${s.slice(firstDot + 1).replace(/\./g, '')}`;
    }
    setFormData((prev) => ({ ...prev, [name]: s }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!Number(formData.shopkeeperId)) {
      setSubmitError('Select a shop for this customer.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiClient.post(API_ENDPOINTS.SAVE_CUSTOMER, buildPayloadFromForm(formData));
      const isEdit = Number(formData.customerId) > 0;
      showToast(isEdit ? 'Customer updated successfully.' : 'Customer saved successfully.', 'success');
      setShowModal(false);
      fetchCustomers();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to save customer';
      setSubmitError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (c) => {
    const id = customerRowId(c);
    if (!id) return;
    setTogglingId(id);
    try {
      await apiClient.post(
        API_ENDPOINTS.SAVE_CUSTOMER,
        buildPayloadFromRow(c, { status: !isActiveCustomer(c) })
      );
      showToast('Customer status updated.', 'success');
      fetchCustomers();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to update status';
      showToast(msg, 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const activeCount = customers.filter(isActiveCustomer).length;
  const inactiveCount = customers.length - activeCount;
  const withDiscountCount = customers.filter((c) => Number(c.discount) > 0).length;

  const getStatusColor = (active) => (active ? 'status-active' : 'status-inactive');

  const displayName = (c) => c.custName ?? c.name ?? '—';
  const displayCode = (c) => c.customerCode ?? '';

  return (
    <div className="users-page">
      <div className="page-header">
        <div>
          <h1>Customers</h1>
          <p>Manage customers across the platform</p>
        </div>
        <div className="header-actions">
          <Button variant="secondary" disabled icon={<Download size={18} />} title="Export is not available yet">
            Export
          </Button>
          <Button variant="primary" icon={<Plus size={18} />} onClick={openAdd}>
            Add customer
          </Button>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search customers…"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="filter-group">
          <Filter size={18} />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="user-stats">
        <div className="user-stat-card">
          <span className="stat-number">{customers.length}</span>
          <span className="stat-label">Total customers</span>
        </div>
        <div className="user-stat-card">
          <span className="stat-number">{activeCount}</span>
          <span className="stat-label">Active</span>
        </div>
        <div className="user-stat-card">
          <span className="stat-number">{inactiveCount}</span>
          <span className="stat-label">Inactive</span>
        </div>
        <div className="user-stat-card">
          <span className="stat-number">{withDiscountCount}</span>
          <span className="stat-label">With discount</span>
        </div>
      </div>

      {loading && (
        <div className="customers-status">
          <Loader className="spin" size={28} aria-hidden />
          <span>Loading customers…</span>
        </div>
      )}
      {listError && !loading && <div className="customers-error">{listError}</div>}

      {!loading && !listError && (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Account code</th>
                  <th>Discount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="customers-empty">
                      No customers found.
                    </td>
                  </tr>
                ) : (
                  paginatedCustomers.map((c) => {
                    const id = customerRowId(c);
                    const key = id || `${displayName(c)}-${c.customerCode ?? ''}`;
                    const active = isActiveCustomer(c);
                    return (
                      <tr key={key}>
                        <td>
                          <div className="user-cell">
                            <div className="user-avatar">{String(displayName(c)).charAt(0) || '?'}</div>
                            <div className="user-info">
                              <span className="user-name">{displayName(c)}</span>
                              {displayCode(c) && (
                                <span className="user-role">{displayCode(c)}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="contact-cell">
                            {(c.email || '') !== '' && (
                              <span className="contact-item">
                                <Mail size={14} /> {c.email}
                              </span>
                            )}
                            {(c.mobileNo || c.phoneNo || '') !== '' && (
                              <span className="contact-item">
                                <Phone size={14} /> {c.mobileNo || c.phoneNo}
                              </span>
                            )}
                            {!c.email && !c.mobileNo && !c.phoneNo && <span className="contact-item">—</span>}
                          </div>
                        </td>
                        <td>{c.custAccountCode ?? '—'}</td>
                        <td className="orders-cell">{c.discount != null ? Number(c.discount) : '—'}</td>
                        <td>
                          <span className={`status-badge ${getStatusColor(active)}`}>
                            {active ? 'active' : 'inactive'}
                          </span>
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button type="button" className="action-btn" title="Edit" onClick={() => openEdit(c)}>
                              <Edit2 size={16} />
                            </button>
                            <button
                              type="button"
                              className="action-btn"
                              title="Change password"
                              onClick={() => openChangePassword(c)}
                            >
                              <KeyRound size={16} />
                            </button>
                            <button
                              type="button"
                              className="action-btn"
                              title={active ? 'Deactivate' : 'Activate'}
                              disabled={!id || togglingId === id}
                              onClick={() => handleToggleStatus(c)}
                            >
                              {togglingId === id ? (
                                <Loader className="spin" size={16} />
                              ) : active ? (
                                <UserX size={16} />
                              ) : (
                                <UserCheck size={16} />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <PaginationBar
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            filteredLength={filteredCustomers.length}
            itemsPerPage={itemsPerPage}
            entityLabel="customers"
          />
        </>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => !submitting && setShowModal(false)}>
          <div className="modal modal--lg" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSubmit}>
              <div className="modal-header">
                <h2>{Number(formData.customerId) > 0 ? 'Edit customer' : 'Add customer'}</h2>
                <button
                  type="button"
                  className="close-btn"
                  disabled={submitting}
                  onClick={() => setShowModal(false)}
                >
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                {submitError && <div className="customers-form-error">{submitError}</div>}

                <FormRow cols={2}>
                  <FormSelect
                    label="Shop"
                    name="shopkeeperId"
                    value={formData.shopkeeperId}
                    onChange={handleChange}
                    required
                    disabled={shopsLoading || !hasShops}
                    placeholder="Select shop…"
                    options={shops
                      .filter((s) => shopkeeperKey(s) > 0)
                      .map((s) => ({
                        value: String(shopkeeperKey(s)),
                        label: shopDisplayName(s),
                      }))}
                  />
                  <FormInput
                    label="Customer name"
                    name="custName"
                    value={formData.custName}
                    onChange={handleChange}
                    placeholder="Full name"
                    required
                  />
                </FormRow>

                <FormRow cols={3}>
                  <FormInput
                    label="Customer code"
                    name="customerCode"
                    value={formData.customerCode}
                    onChange={handleChange}
                    placeholder="e.g. CUST-001"
                  />
                  <FormInput
                    label="Account code"
                    name="custAccountCode"
                    value={formData.custAccountCode}
                    onChange={handleChange}
                    placeholder="Account code"
                  />
                  <FormInput
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                  />
                </FormRow>

                <FormRow cols={2}>
                  <FormField label="Mobile">
                    <PhoneInput
                      international
                      defaultCountry={DEFAULT_PHONE_COUNTRY}
                      value={formData.mobileNo || undefined}
                      onChange={(v) => setFormData((prev) => ({ ...prev, mobileNo: v || '' }))}
                      className="phone-input"
                      numberInputProps={{ name: 'mobileNo', type: 'tel', autoComplete: 'tel' }}
                    />
                  </FormField>
                  <FormField label="Phone">
                    <PhoneInput
                      international
                      defaultCountry={DEFAULT_PHONE_COUNTRY}
                      value={formData.phoneNo || undefined}
                      onChange={(v) => setFormData((prev) => ({ ...prev, phoneNo: v || '' }))}
                      className="phone-input"
                      numberInputProps={{ name: 'phoneNo', type: 'tel', autoComplete: 'tel' }}
                    />
                  </FormField>
                </FormRow>

                <FormInput
                  label="Address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Street, city, postal code"
                />

                <FormRow cols={3}>
                  <FormInput
                    label="NTN"
                    name="ntn"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.ntn}
                    onChange={handleDigitsOnlyChange}
                    placeholder="Enter NTN"
                    maxLength={20}
                    autoComplete="off"
                  />
                  <FormInput
                    label="CNIC"
                    name="cnic"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.cnic}
                    onChange={handleDigitsOnlyChange}
                    placeholder="13-digit CNIC number"
                    maxLength={13}
                    autoComplete="off"
                  />
                  <FormInput
                    label="Payment term ID"
                    name="paymentTermId"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={formData.paymentTermId}
                    onChange={handleDigitsOnlyChange}
                    placeholder="0"
                    autoComplete="off"
                  />
                </FormRow>

                <FormRow cols={3}>
                  <FormInput
                    label="Latitude"
                    name="latitude"
                    inputMode="decimal"
                    value={formData.latitude}
                    onChange={handleCoordChange}
                    placeholder="0"
                    autoComplete="off"
                  />
                  <FormInput
                    label="Longitude"
                    name="longitude"
                    inputMode="decimal"
                    value={formData.longitude}
                    onChange={handleCoordChange}
                    placeholder="0"
                    autoComplete="off"
                  />
                  <FormInput
                    label="Discount"
                    name="discount"
                    inputMode="decimal"
                    value={formData.discount}
                    onChange={handleUnsignedDecimalChange}
                    placeholder="0"
                    autoComplete="off"
                  />
                </FormRow>

                <FormRow cols={2}>
                  <FormField label="Rating" legend>
                    <StarRatingInput
                      value={formData.ratingId}
                      onChange={(n) => setFormData((prev) => ({ ...prev, ratingId: n }))}
                    />
                  </FormField>
                  <RadioGroup
                    label="Status"
                    name="customer-status"
                    ariaLabel="Customer status"
                    value={formData.status}
                    options={STATUS_OPTIONS}
                    onChange={(v) => setFormData((prev) => ({ ...prev, status: v }))}
                  />
                </FormRow>
              </div>
              <div className="modal-footer">
                <Button variant="secondary" disabled={submitting} onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" loading={submitting}>
                  {Number(formData.customerId) > 0 ? 'Save changes' : 'Add customer'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ChangePasswordModal
        open={Boolean(passwordTarget)}
        onClose={() => setPasswordTarget(null)}
        initialUserName={passwordTarget?.userName || ''}
        accountLabel={passwordTarget?.label || 'customer account'}
        oldPasswordRequired={false}
      />
    </div>
  );
};

export default Users;
