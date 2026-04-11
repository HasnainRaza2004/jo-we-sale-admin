import React, { useState, useEffect, useCallback } from 'react';
import {
  GitBranch,
  Plus,
  Edit2,
  Search,
  X,
  Loader,
  Store,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import PhoneInput, { parsePhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import apiClient from '../config/api';
import { API_ENDPOINTS } from '../config/constants';
import { useToast } from '../components/ToastProvider';
import { PaginationBar } from '../components/PaginationBar';
import './Users.css';
import './Branches.css';

const DEFAULT_PHONE_COUNTRY = 'ZA';

const toInternationalE164 = (val) => {
  const s = val != null ? String(val).trim() : '';
  if (!s) return '';
  try {
    const parsed = parsePhoneNumber(s, DEFAULT_PHONE_COUNTRY);
    if (parsed) return parsed.format('E.164');
  } catch { /* ignore */ }
  return s.startsWith('+') ? s : '';
};

const EMPTY_FORM = {
  branchID: 0,
  shopkeeperId: '',
  branchName: '',
  phoneNo: '',
  mobileNumber: '',
  email: '',
  address: '',
  latitude: '',
  longitude: '',
  status: true,
};

const unwrapList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

const shopkeeperKey = (s) => Number(s.shopkeeperId ?? s.id) || 0;
const shopDisplayName = (s) => (s.businessName || s.name || 'Unnamed shop').trim() || 'Unnamed shop';
const isActive = (b) => b.status !== false && b.status !== 'false';

const rowToForm = (b) => ({
  branchID: Number(b.branchID ?? b.branchId) || 0,
  shopkeeperId: b.shopkeeperId != null ? String(b.shopkeeperId) : '',
  branchName: b.branchName ?? '',
  phoneNo: b.phoneNo ?? '',
  mobileNumber: b.mobileNumber ?? '',
  email: b.email ?? '',
  address: b.address ?? '',
  latitude: b.latitude != null && b.latitude !== '' ? String(b.latitude) : '',
  longitude: b.longitude != null && b.longitude !== '' ? String(b.longitude) : '',
  status: isActive(b),
});

const Branches = () => {
  const { showToast } = useToast();

  const [shops, setShops] = useState([]);
  const [shopsLoading, setShopsLoading] = useState(true);

  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const fetchShops = useCallback(async () => {
    setShopsLoading(true);
    try {
      const { data } = await apiClient.get(API_ENDPOINTS.SHOPKEEPERS);
      setShops(unwrapList(data));
    } catch {
      setShops([]);
    } finally {
      setShopsLoading(false);
    }
  }, []);

  const fetchBranches = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const { data } = await apiClient.get(API_ENDPOINTS.SHOP_BRANCHES);
      setBranches(unwrapList(data));
    } catch (e) {
      setListError(e.response?.data?.message || e.message || 'Failed to load branches');
      setBranches([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShops();
    fetchBranches();
  }, [fetchShops, fetchBranches]);

  const shopLabel = (shopkeeperId) => {
    const id = Number(shopkeeperId);
    const s = shops.find((x) => shopkeeperKey(x) === id);
    return s ? shopDisplayName(s) : `Shop #${id}`;
  };

  const filtered = branches.filter((b) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      (b.branchName || '').toLowerCase().includes(q) ||
      shopLabel(b.shopkeeperId).toLowerCase().includes(q) ||
      (b.email || '').toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && isActive(b)) ||
      (statusFilter === 'inactive' && !isActive(b));
    return matchesSearch && matchesStatus;
  });

  const pageSlice = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const activeCount = branches.filter(isActive).length;
  const inactiveCount = branches.length - activeCount;

  const openAdd = () => {
    setFormData({ ...EMPTY_FORM });
    setSubmitError(null);
    setShowModal(true);
  };

  const openEdit = (b) => {
    setSubmitError(null);
    setFormData(rowToForm(b));
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const buildPayload = () => ({
    branchID: Number(formData.branchID) || 0,
    shopkeeperId: Number(formData.shopkeeperId) || 0,
    branchName: formData.branchName.trim(),
    phoneNo: toInternationalE164(formData.phoneNo),
    mobileNumber: toInternationalE164(formData.mobileNumber),
    email: formData.email.trim(),
    address: formData.address.trim(),
    latitude: formData.latitude === '' ? 0 : Number(formData.latitude),
    longitude: formData.longitude === '' ? 0 : Number(formData.longitude),
    status: Boolean(formData.status),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!Number(formData.shopkeeperId)) {
      setSubmitError('Select a shop for this branch.');
      return;
    }
    if (!formData.branchName.trim()) {
      setSubmitError('Branch name is required.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiClient.post(API_ENDPOINTS.SAVE_SHOP_BRANCH, buildPayload());
      const isEdit = Number(formData.branchID) > 0;
      showToast(isEdit ? 'Branch updated successfully.' : 'Branch created successfully.', 'success');
      setShowModal(false);
      fetchBranches();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to save branch';
      setSubmitError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const hasShops = shops.some((s) => shopkeeperKey(s) > 0);

  return (
    <div className="branches-page">
      <div className="page-header">
        <div>
          <h1>Branches</h1>
          <p>Manage shop branch locations.</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={openAdd} disabled={shopsLoading}>
            {shopsLoading ? <Loader className="spin" size={18} /> : <Plus size={18} />}
            Add branch
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="branch-stats">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9', color: '#4caf50' }}>
            <CheckCircle size={20} />
          </div>
          <div>
            <span className="stat-number">{activeCount}</span>
            <span className="stat-label">Active</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fce4ec', color: '#e91e63' }}>
            <XCircle size={20} />
          </div>
          <div>
            <span className="stat-number">{inactiveCount}</span>
            <span className="stat-label">Inactive</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd', color: '#2196f3' }}>
            <GitBranch size={20} />
          </div>
          <div>
            <span className="stat-number">{branches.length}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by branch, shop, or email…"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
          />
        </div>
        <div className="filter-group">
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Loading / error */}
      {loading && (
        <div className="branches-status">
          <Loader className="spin" size={28} />
          <span>Loading branches…</span>
        </div>
      )}
      {listError && !loading && <div className="branches-error">{listError}</div>}

      {/* Table */}
      {!loading && !listError && (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Shop</th>
                  <th>Branch</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageSlice.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="branches-empty-cell">No branches found.</td>
                  </tr>
                ) : (
                  pageSlice.map((b) => {
                    const id = b.branchID ?? b.branchId;
                    return (
                      <tr key={id}>
                        <td>
                          <span className="branches-shop-cell">
                            <Store size={16} aria-hidden />
                            {shopLabel(b.shopkeeperId)}
                          </span>
                        </td>
                        <td className="branch-name-cell">{b.branchName || '—'}</td>
                        <td>{b.phoneNo || '—'}</td>
                        <td>{b.email || '—'}</td>
                        <td>{b.address || '—'}</td>
                        <td>
                          <span className={`status-pill ${isActive(b) ? 'status-pill--on' : 'status-pill--off'}`}>
                            {isActive(b) ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button type="button" className="action-btn" title="Edit" onClick={() => openEdit(b)}>
                              <Edit2 size={16} />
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
            filteredLength={filtered.length}
            itemsPerPage={itemsPerPage}
            entityLabel="branches"
          />
        </>
      )}

      {/* Add / Edit modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => !submitting && setShowModal(false)}>
          <div className="modal branch-modal" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSubmit}>
              <div className="modal-header">
                <h2>{Number(formData.branchID) > 0 ? 'Edit branch' : 'Add branch'}</h2>
                <button type="button" className="close-btn" disabled={submitting} onClick={() => setShowModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body branch-modal__body">
                {submitError && <div className="branches-form-error">{submitError}</div>}
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="branch-shopkeeperId">Shop</label>
                    <select
                      id="branch-shopkeeperId"
                      name="shopkeeperId"
                      value={formData.shopkeeperId}
                      onChange={handleChange}
                      required
                      disabled={shopsLoading || !hasShops}
                    >
                      <option value="">Select shop…</option>
                      {shops
                        .filter((s) => shopkeeperKey(s) > 0)
                        .map((s) => {
                          const id = shopkeeperKey(s);
                          return (
                            <option key={id} value={String(id)}>
                              {shopDisplayName(s)}
                            </option>
                          );
                        })}
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="branch-branchName">Branch name</label>
                    <input
                      id="branch-branchName"
                      name="branchName"
                      value={formData.branchName}
                      onChange={handleChange}
                      placeholder="e.g. Downtown store"
                      autoComplete="organization-title"
                    />
                  </div>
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
                      value={formData.mobileNumber || undefined}
                      onChange={(v) => setFormData((prev) => ({ ...prev, mobileNumber: v || '' }))}
                      className="phone-input"
                      numberInputProps={{ name: 'mobileNumber', type: 'tel', autoComplete: 'tel' }}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="branch-email">Email</label>
                    <input
                      id="branch-email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      autoComplete="email"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="branch-address">Address</label>
                    <input
                      id="branch-address"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="Street, city…"
                    />
                  </div>
                </div>
                <div className="form-row form-row--3">
                  <div className="form-group">
                    <label htmlFor="branch-latitude">Latitude</label>
                    <input
                      id="branch-latitude"
                      name="latitude"
                      type="number"
                      step="any"
                      value={formData.latitude}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="branch-longitude">Longitude</label>
                    <input
                      id="branch-longitude"
                      name="longitude"
                      type="number"
                      step="any"
                      value={formData.longitude}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-group">
                    <span className="form-group__legend">Status</span>
                    <div className="status-radio-row" role="radiogroup" aria-label="Branch status">
                      <label className="status-radio">
                        <input
                          type="radio"
                          name="branch-status"
                          checked={formData.status === true}
                          onChange={() => setFormData((prev) => ({ ...prev, status: true }))}
                        />
                        <span>Active</span>
                      </label>
                      <label className="status-radio">
                        <input
                          type="radio"
                          name="branch-status"
                          checked={formData.status === false}
                          onChange={() => setFormData((prev) => ({ ...prev, status: false }))}
                        />
                        <span>Inactive</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" disabled={submitting} onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting || !hasShops}>
                  {submitting ? <Loader className="spin" size={18} /> : null}
                  {Number(formData.branchID) > 0 ? 'Update branch' : 'Save branch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Branches;
