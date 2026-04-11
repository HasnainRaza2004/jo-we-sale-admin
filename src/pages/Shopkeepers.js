import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Plus,
  Edit2,
  Eye,
  X,
  Store,
  CheckCircle,
  XCircle,
  Mail,
  Phone,
  Loader,
  Star,
  ChevronDown,
  ShoppingBag,
  Truck,
  UtensilsCrossed,
  Wrench,
  Globe,
} from 'lucide-react';
import PhoneInput, { parsePhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import apiClient from '../config/api';
import { API_ENDPOINTS } from '../config/constants';
import { useToast } from '../components/ToastProvider';
import { PaginationBar } from '../components/PaginationBar';
import './Users.css';
import './Shopkeepers.css';

const DEFAULT_PHONE_COUNTRY = 'ZA';

/** Normalize to E.164 for API; keeps partial international strings that start with "+". */
const toInternationalE164 = (val) => {
  const s = val != null ? String(val).trim() : '';
  if (!s) return '';
  try {
    const parsed = parsePhoneNumber(s, DEFAULT_PHONE_COUNTRY);
    if (parsed) return parsed.format('E.164');
  } catch {
    /* ignore */
  }
  return s.startsWith('+') ? s : '';
};

/** Mock business types (id 1–5) until API provides a lookup endpoint. */
const MOCK_BUSINESS_TYPES = [
  { id: 1, name: 'Retail store', icon: ShoppingBag, color: '#3498db' },
  { id: 2, name: 'Wholesale', icon: Truck, color: '#27ae60' },
  { id: 3, name: 'Restaurant / food', icon: UtensilsCrossed, color: '#e67e22' },
  { id: 4, name: 'Services', icon: Wrench, color: '#9b59b6' },
  { id: 5, name: 'Online / e-commerce', icon: Globe, color: '#2980b9' },
];

const businessTypeLabel = (id) => {
  const n = Number(id);
  const row = MOCK_BUSINESS_TYPES.find((t) => t.id === n);
  return row ? row.name : id != null && id !== '' ? String(id) : '—';
};

/** Icon + color; matches add-shop business type options (ids 1–5). */
const businessTypeVisual = (businessTypeId) => {
  const row = MOCK_BUSINESS_TYPES.find((t) => t.id === Number(businessTypeId));
  if (!row) return { Icon: Store, color: null };
  return { Icon: row.icon, color: row.color };
};

const BusinessTypeAvatar = ({ businessTypeId, className, iconSize }) => {
  const { Icon, color } = businessTypeVisual(businessTypeId);
  return (
    <div
      className={`${className}${color ? ' business-type-avatar--typed' : ''}`}
      style={color ? { background: `${color}18`, color } : undefined}
    >
      <Icon size={iconSize} aria-hidden />
    </div>
  );
};

const BusinessTypeDropdown = ({ value, onChange }) => {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  const selected = MOCK_BUSINESS_TYPES.find((t) => t.id === Number(value));

  React.useEffect(() => {
    if (!open) return undefined;
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="btype-dropdown" ref={ref}>
      <button
        type="button"
        className={`btype-dropdown__trigger ${open ? 'btype-dropdown__trigger--open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selected ? (
          <span className="btype-dropdown__selected">
            <span className="btype-dropdown__icon" style={{ color: selected.color }}>
              <selected.icon size={14} />
            </span>
            {selected.name}
          </span>
        ) : (
          <span className="btype-dropdown__placeholder">Select type…</span>
        )}
        <ChevronDown size={18} className={`btype-dropdown__chevron ${open ? 'btype-dropdown__chevron--open' : ''}`} />
      </button>

      {open && (
        <ul className="btype-dropdown__menu" role="listbox">
          {MOCK_BUSINESS_TYPES.map((t) => {
            const Icon = t.icon;
            const isSelected = t.id === Number(value);
            return (
              <li
                key={t.id}
                role="option"
                aria-selected={isSelected}
                className={`btype-dropdown__option ${isSelected ? 'btype-dropdown__option--active' : ''}`}
                onClick={() => {
                  onChange(String(t.id));
                  setOpen(false);
                }}
              >
                <span className="btype-dropdown__opt-icon" style={{ background: `${t.color}18`, color: t.color }}>
                  <Icon size={18} />
                </span>
                <span className="btype-dropdown__opt-name">{t.name}</span>
                {isSelected && <CheckCircle size={16} className="btype-dropdown__check" />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

const StarRatingInput = ({ value, onChange }) => {
  const selected = Math.min(5, Math.max(0, Number(value) || 0));
  return (
    <div className="star-rating" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= selected;
        return (
          <button
            key={i}
            type="button"
            className={`star-rating__btn ${filled ? 'star-rating__btn--filled' : ''}`}
            onClick={() => onChange(i)}
            aria-label={`${i} of 5 stars`}
            aria-pressed={filled}
          >
            <Star
              size={28}
              className="star-rating__icon"
              fill={filled ? 'currentColor' : 'none'}
              strokeWidth={filled ? 0 : 1.75}
            />
          </button>
        );
      })}
    </div>
  );
};

const EMPTY_FORM = {
  shopkeeperId: 0,
  shopkeeperName: '',
  businessName: '',
  businessTypeId: '',
  address: '',
  ntn: '',
  cnic: '',
  phoneNo: '',
  mobileNumber: '',
  website: '',
  email: '',
  status: true,
  latitude: '',
  longitude: '',
  ratingId: '',
};

const rowToForm = (s) => ({
  shopkeeperId: Number(s.shopkeeperId ?? s.id) || 0,
  shopkeeperName: s.shopkeeperName ?? '',
  businessName: s.businessName ?? s.name ?? '',
  businessTypeId: s.businessTypeId != null ? String(s.businessTypeId) : '',
  address: s.address ?? '',
  ntn: String(s.ntn ?? '').replace(/\D/g, ''),
  cnic: String(s.cnic ?? '').replace(/\D/g, ''),
  phoneNo: s.phoneNo ?? s.phone ?? '',
  mobileNumber: s.mobileNumber ?? '',
  website: s.website ?? '',
  email: s.email ?? '',
  status: s.status !== false && s.status !== 'false',
  latitude: s.latitude != null && s.latitude !== '' ? String(s.latitude) : '',
  longitude: s.longitude != null && s.longitude !== '' ? String(s.longitude) : '',
  ratingId: s.ratingId != null ? String(s.ratingId) : '',
});

const Shopkeepers = () => {
  const { showToast } = useToast();
  const [shopkeepers, setShopkeepers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [detailShop, setDetailShop] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchShopkeepers = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const { data } = await apiClient.get(API_ENDPOINTS.SHOPKEEPERS);
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data?.result)
            ? data.result
            : [];
      setShopkeepers(list);
    } catch (e) {
      setListError(e.response?.data?.message || e.message || 'Failed to load shopkeepers');
      setShopkeepers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchShopkeepers();
  }, [fetchShopkeepers]);

  const filtered = shopkeepers.filter((s) => {
    const q = searchQuery.toLowerCase();
    const name = (s.businessName || s.name || '').toLowerCase();
    const owner = (s.shopkeeperName || s.owner || '').toLowerCase();
    const mail = (s.email || '').toLowerCase();
    const matchesSearch = !q || name.includes(q) || owner.includes(q) || mail.includes(q);
    const active = s.status !== false && s.status !== 'false';
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && active) ||
      (statusFilter === 'inactive' && !active);
    return matchesSearch && matchesStatus;
  });

  const pageSlice = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const openAdd = () => {
    setFormData({ ...EMPTY_FORM });
    setSubmitError(null);
    setShowForm(true);
  };

  /** Edit uses the shop object from the list (GetShopkeepers); backend updates by shopkeeperId on save. */
  const openEdit = (s) => {
    setSubmitError(null);
    setFormData(rowToForm(s));
    setShowForm(true);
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

  const buildPayload = () => ({
    shopkeeperId: Number(formData.shopkeeperId) || 0,
    shopkeeperName: formData.shopkeeperName,
    businessName: formData.businessName,
    businessTypeId: Number(formData.businessTypeId) || 0,
    address: formData.address,
    ntn: formData.ntn,
    cnic: formData.cnic,
    phoneNo: toInternationalE164(formData.phoneNo),
    mobileNumber: toInternationalE164(formData.mobileNumber),
    website: formData.website,
    email: formData.email,
    status: Boolean(formData.status),
    latitude: formData.latitude === '' ? 0 : Number(formData.latitude),
    longitude: formData.longitude === '' ? 0 : Number(formData.longitude),
    ratingId: Number(formData.ratingId) || 0,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiClient.post(API_ENDPOINTS.SAVE_SHOPKEEPER, buildPayload());
      const isEdit = Number(formData.shopkeeperId) > 0;
      showToast(isEdit ? 'Shop updated successfully.' : 'Shop created successfully.', 'success');
      setShowForm(false);
      fetchShopkeepers();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to save shopkeeper';
      setSubmitError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const isActive = (s) => s.status !== false && s.status !== 'false';
  const activeCount = shopkeepers.filter(isActive).length;
  const inactiveCount = shopkeepers.length - activeCount;

  return (
    <div className="shopkeepers-page">
      <div className="page-header">
        <div>
          <h1>Shops</h1>
          <p>Add, edit, and list shops</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} />
            Add shop
          </button>
        </div>
      </div>

      <div className="shopkeeper-stats">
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
            <Store size={20} />
          </div>
          <div>
            <span className="stat-number">{shopkeepers.length}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by business, owner, or email…"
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

      {loading && (
        <div className="shopkeepers-status">
          <Loader className="spin" size={28} />
          <span>Loading shops…</span>
        </div>
      )}
      {listError && !loading && <div className="shopkeepers-error">{listError}</div>}

      {!loading && !listError && (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Business</th>
                  <th>Owner</th>
                  <th>Contact</th>
                  <th>Location</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageSlice.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="shopkeepers-empty">No shopkeepers found.</td>
                  </tr>
                ) : (
                  pageSlice.map((s) => {
                    const id = s.shopkeeperId ?? s.id;
                    const business = s.businessName || s.name || '—';
                    const owner = s.shopkeeperName || s.owner || '—';
                    return (
                      <tr key={id}>
                        <td>
                          <div className="store-cell">
                            <BusinessTypeAvatar businessTypeId={s.businessTypeId} className="store-avatar" iconSize={20} />
                            <span className="store-name">{business}</span>
                          </div>
                        </td>
                        <td className="owner-cell">{owner}</td>
                        <td>
                          <div className="contact-cell">
                            {s.email && (
                              <span>
                                <Mail size={14} /> {s.email}
                              </span>
                            )}
                            {(s.mobileNumber || s.phoneNo) && (
                              <span>
                                <Phone size={14} /> {s.mobileNumber || s.phoneNo}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="owner-cell">{s.address || '—'}</td>
                        <td>
                          <span className={`status-badge-shop ${isActive(s) ? 'status-approved' : 'status-rejected'}`}>
                            {isActive(s) ? <CheckCircle size={14} /> : <XCircle size={14} />}
                            {isActive(s) ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button type="button" className="action-btn" title="View" onClick={() => setDetailShop(s)}>
                              <Eye size={16} />
                            </button>
                            <button type="button" className="action-btn" title="Edit" onClick={() => openEdit(s)}>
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
            entityLabel="shops"
          />
        </>
      )}

      {detailShop && (() => {
        const d = detailShop;
        const biz = businessTypeVisual(d.businessTypeId);
        const BizIcon = biz.Icon;
        const rating = Math.min(5, Math.max(0, Number(d.ratingId) || 0));
        const val = (v) => (v !== undefined && v !== null && v !== '' ? String(v) : '—');
        return (
          <div className="modal-overlay" onClick={() => setDetailShop(null)}>
            <div className="modal shopkeeper-detail-modal" onClick={(e) => e.stopPropagation()}>
              {/* Header card */}
              <div className="sd-header">
                <BusinessTypeAvatar businessTypeId={d.businessTypeId} className="sd-header__avatar" iconSize={28} />
                <div className="sd-header__info">
                  <h2 className="sd-header__name">{d.businessName || d.name || '—'}</h2>
                  <span className="sd-header__owner">{d.shopkeeperName || '—'}</span>
                </div>
                <span className={`status-badge-shop ${isActive(d) ? 'status-approved' : 'status-rejected'}`}>
                  {isActive(d) ? 'Active' : 'Inactive'}
                </span>
                <button type="button" className="close-btn sd-header__close" onClick={() => setDetailShop(null)}>
                  <X size={18} />
                </button>
              </div>

              {/* Body */}
              <div className="sd-body">
                {/* Business type + rating row */}
                <div className="sd-highlight-row">
                  <div className="sd-chip" style={biz.color ? { background: `${biz.color}14`, color: biz.color, border: `1px solid ${biz.color}30` } : undefined}>
                    <BizIcon size={16} />
                    <span>{businessTypeLabel(d.businessTypeId)}</span>
                  </div>
                  <div className="sd-stars" title={`Rating: ${rating}/5`}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} size={18} fill={i <= rating ? 'var(--primary)' : 'none'} color={i <= rating ? 'var(--primary)' : 'var(--grey)'} strokeWidth={i <= rating ? 0 : 1.5} />
                    ))}
                  </div>
                </div>

                {/* Details grid */}
                <div className="sd-grid">
                  <div className="sd-field">
                    <Mail size={14} className="sd-field__icon" />
                    <div>
                      <span className="sd-field__label">Email</span>
                      <span className="sd-field__value">{val(d.email)}</span>
                    </div>
                  </div>
                  <div className="sd-field">
                    <Phone size={14} className="sd-field__icon" />
                    <div>
                      <span className="sd-field__label">Phone</span>
                      <span className="sd-field__value">{val(d.phoneNo)}</span>
                    </div>
                  </div>
                  <div className="sd-field">
                    <Phone size={14} className="sd-field__icon" />
                    <div>
                      <span className="sd-field__label">Mobile</span>
                      <span className="sd-field__value">{val(d.mobileNumber)}</span>
                    </div>
                  </div>
                  <div className="sd-field">
                    <Globe size={14} className="sd-field__icon" />
                    <div>
                      <span className="sd-field__label">Website</span>
                      <span className="sd-field__value">{val(d.website)}</span>
                    </div>
                  </div>
                </div>

                <div className="sd-grid">
                  <div className="sd-field">
                    <span className="sd-field__icon sd-field__icon--text">NTN</span>
                    <div>
                      <span className="sd-field__label">NTN</span>
                      <span className="sd-field__value">{val(d.ntn)}</span>
                    </div>
                  </div>
                  <div className="sd-field">
                    <span className="sd-field__icon sd-field__icon--text">ID</span>
                    <div>
                      <span className="sd-field__label">CNIC</span>
                      <span className="sd-field__value">{val(d.cnic)}</span>
                    </div>
                  </div>
                </div>

                {d.address && (
                  <div className="sd-address">
                    <span className="sd-field__label">Address</span>
                    <span className="sd-field__value">{d.address}</span>
                  </div>
                )}

                {(Number(d.latitude) !== 0 || Number(d.longitude) !== 0) && (
                  <div className="sd-coords">
                    <span className="sd-field__label">Coordinates</span>
                    <span className="sd-field__value">{d.latitude}, {d.longitude}</span>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="sd-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setDetailShop(null)}>Close</button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => { openEdit(d); setDetailShop(null); }}
                >
                  <Edit2 size={16} /> Edit
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal shopkeeper-form-modal" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSubmit}>
              <div className="modal-header">
                <h2>{formData.shopkeeperId ? 'Edit shop' : 'Add shop'}</h2>
                <button type="button" className="close-btn" onClick={() => setShowForm(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                {submitError && <div className="shopkeepers-form-error">{submitError}</div>}
                <div className="form-row">
                  <div className="form-group">
                    <label>Shopkeeper name *</label>
                    <input name="shopkeeperName" value={formData.shopkeeperName} onChange={handleChange} required placeholder="Owner / contact name" />
                  </div>
                  <div className="form-group">
                    <label>Business name *</label>
                    <input name="businessName" value={formData.businessName} onChange={handleChange} required placeholder="Store or business name" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Business type</label>
                    <BusinessTypeDropdown
                      value={formData.businessTypeId}
                      onChange={(v) => setFormData((prev) => ({ ...prev, businessTypeId: v }))}
                    />
                  </div>
                  <div className="form-group">
                    <label>Rating</label>
                    <StarRatingInput
                      value={formData.ratingId}
                      onChange={(n) => setFormData((prev) => ({ ...prev, ratingId: n }))}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input name="address" value={formData.address} onChange={handleChange} placeholder="Street, city…" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>NTN</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      name="ntn"
                      value={formData.ntn}
                      onChange={handleDigitsOnlyChange}
                      placeholder="Numbers only"
                      title="Numbers only"
                      maxLength={20}
                      autoComplete="off"
                    />
                  </div>
                  <div className="form-group">
                    <label>CNIC</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      name="cnic"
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
                    <label>Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="email@example.com" />
                  </div>
                  <div className="form-group">
                    <label>Website</label>
                    <input name="website" value={formData.website} onChange={handleChange} placeholder="https://…" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Latitude</label>
                    <input type="number" step="any" name="latitude" value={formData.latitude} onChange={handleChange} placeholder="0" />
                  </div>
                  <div className="form-group">
                    <label>Longitude</label>
                    <input type="number" step="any" name="longitude" value={formData.longitude} onChange={handleChange} placeholder="0" />
                  </div>
                </div>
                <div className="form-group">
                  <span className="form-group__legend">Status</span>
                  <div className="status-radio-row" role="radiogroup" aria-label="Status">
                    <label className="status-radio">
                      <input
                        type="radio"
                        name="shopkeeper-status"
                        checked={formData.status === true}
                        onChange={() => setFormData((prev) => ({ ...prev, status: true }))}
                      />
                      <span>Active</span>
                    </label>
                    <label className="status-radio">
                      <input
                        type="radio"
                        name="shopkeeper-status"
                        checked={formData.status === false}
                        onChange={() => setFormData((prev) => ({ ...prev, status: false }))}
                      />
                      <span>Inactive</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <Loader className="spin" size={18} /> : null}
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shopkeepers;
