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
import { useToast } from '../components/ToastProvider';
import { PaginationBar } from '../components/PaginationBar';
import StarRatingInput from '../components/StarRatingInput';

const parseCustomerList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

const customerRowId = (c) => Number(c.customerId ?? c.id) || 0;

const isActiveCustomer = (c) => c.status !== false && c.status !== 'false';

const EMPTY_FORM = {
  customerId: 0,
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
});

const buildPayloadFromRow = (c, overrides = {}) => ({
  ...buildPayloadFromForm(rowToForm(c)),
  ...overrides,
});

const Users = () => {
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
  const itemsPerPage = 5;

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const { data } = await apiClient.get(API_ENDPOINTS.GET_CUSTOMERS);
      setCustomers(parseCustomerList(data));
    } catch (e) {
      const msg = e.response?.data?.message || e.message || 'Failed to load customers';
      setListError(msg);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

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

  const handleCoordChange = (e) => {
    const { name, value } = e.target;
    let raw = value.replace(/[^\d.-]/g, '');
    const neg = raw.startsWith('-');
    raw = raw.replace(/-/g, '');
    const dot = raw.indexOf('.');
    const body =
      dot === -1 ? raw : `${raw.slice(0, dot)}${raw.slice(dot + 1).replace(/\./g, '')}`;
    setFormData((prev) => ({ ...prev, [name]: (neg ? '-' : '') + body }));
  };

  const handleUnsignedDecimalChange = (e) => {
    const { name, value } = e.target;
    const cleaned = value.replace(/[^\d.]/g, '');
    const dot = cleaned.indexOf('.');
    const next =
      dot === -1 ? cleaned : `${cleaned.slice(0, dot)}${cleaned.slice(dot + 1).replace(/\./g, '')}`;
    setFormData((prev) => ({ ...prev, [name]: next }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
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
          <button type="button" className="btn btn-secondary" disabled title="Export is not available yet">
            <Download size={18} />
            Export
          </button>
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} />
            Add customer
          </button>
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

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="custName">Customer name</label>
                    <input
                      id="custName"
                      name="custName"
                      value={formData.custName}
                      onChange={handleChange}
                      placeholder="Name"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="customerCode">Customer code</label>
                    <input
                      id="customerCode"
                      name="customerCode"
                      value={formData.customerCode}
                      onChange={handleChange}
                      placeholder="Code"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="custAccountCode">Account code</label>
                    <input
                      id="custAccountCode"
                      name="custAccountCode"
                      value={formData.custAccountCode}
                      onChange={handleChange}
                      placeholder="Account code"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="Email"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="address">Address</label>
                  <input
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Address"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Phone</label>
                    <PhoneInput
                      international
                      defaultCountry={DEFAULT_PHONE_COUNTRY}
                      value={formData.phoneNo || undefined}
                      onChange={(v) => setFormData((prev) => ({ ...prev, phoneNo: v || '' }))}
                      className="phone-input"
                      numberInputProps={{ name: 'phoneNo', type: 'tel', autoComplete: 'tel' }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Mobile</label>
                    <PhoneInput
                      international
                      defaultCountry={DEFAULT_PHONE_COUNTRY}
                      value={formData.mobileNo || undefined}
                      onChange={(v) => setFormData((prev) => ({ ...prev, mobileNo: v || '' }))}
                      className="phone-input"
                      numberInputProps={{ name: 'mobileNo', type: 'tel', autoComplete: 'tel' }}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="ntn">NTN</label>
                    <input
                      id="ntn"
                      name="ntn"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.ntn}
                      onChange={handleDigitsOnlyChange}
                      placeholder="Numbers only"
                      title="Numbers only"
                      maxLength={20}
                      autoComplete="off"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="cnic">CNIC</label>
                    <input
                      id="cnic"
                      name="cnic"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.cnic}
                      onChange={handleDigitsOnlyChange}
                      placeholder="Numbers only"
                      title="Numbers only"
                      maxLength={13}
                      autoComplete="off"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="latitude">Latitude</label>
                    <input
                      id="latitude"
                      name="latitude"
                      type="text"
                      inputMode="decimal"
                      value={formData.latitude}
                      onChange={handleCoordChange}
                      placeholder="0"
                      title="Numbers, optional minus and decimal point"
                      autoComplete="off"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="longitude">Longitude</label>
                    <input
                      id="longitude"
                      name="longitude"
                      type="text"
                      inputMode="decimal"
                      value={formData.longitude}
                      onChange={handleCoordChange}
                      placeholder="0"
                      title="Numbers, optional minus and decimal point"
                      autoComplete="off"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Rating</label>
                    <StarRatingInput
                      value={formData.ratingId}
                      onChange={(n) => setFormData((prev) => ({ ...prev, ratingId: n }))}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="paymentTermId">Payment term ID</label>
                    <input
                      id="paymentTermId"
                      name="paymentTermId"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={formData.paymentTermId}
                      onChange={handleDigitsOnlyChange}
                      placeholder="0"
                      title="Numbers only"
                      autoComplete="off"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="discount">Discount</label>
                    <input
                      id="discount"
                      name="discount"
                      type="text"
                      inputMode="decimal"
                      value={formData.discount}
                      onChange={handleUnsignedDecimalChange}
                      placeholder="0"
                      title="Numbers only; optional decimal point"
                      autoComplete="off"
                    />
                  </div>
                  <div className="form-group form-group--check">
                    <input
                      id="status"
                      name="status"
                      type="checkbox"
                      checked={Boolean(formData.status)}
                      onChange={handleChange}
                    />
                    <label htmlFor="status">Active</label>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" disabled={submitting} onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Saving…' : Number(formData.customerId) > 0 ? 'Save changes' : 'Add customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
