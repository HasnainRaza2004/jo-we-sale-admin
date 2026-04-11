import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Plus,
  Edit2,
  X,
  FolderTree,
  Loader,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import apiClient from '../config/api';
import { API_ENDPOINTS } from '../config/constants';
import { useToast } from '../components/ToastProvider';
import { PaginationBar } from '../components/PaginationBar';
import './Users.css';
import './Categories.css';

const EMPTY_FORM = {
  id: 0,
  categoryType: '',
  isActive: true,
};

const unwrapList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

const isActiveRow = (c) => c.isActive !== false && c.isActive !== 'false';

const rowToForm = (c) => ({
  id: Number(c.id) || 0,
  categoryType: c.categoryType ?? '',
  isActive: isActiveRow(c),
});

const Categories = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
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

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const { data } = await apiClient.get(API_ENDPOINTS.PRODUCT_CATEGORIES);
      setCategories(unwrapList(data));
    } catch (e) {
      setListError(e.response?.data?.message || e.message || 'Failed to load categories');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filtered = categories.filter((c) => {
    const q = searchQuery.toLowerCase();
    const name = (c.categoryType || '').toLowerCase();
    const matchesSearch = !q || name.includes(q);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && isActiveRow(c)) ||
      (statusFilter === 'inactive' && !isActiveRow(c));
    return matchesSearch && matchesStatus;
  });

  const pageSlice = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const activeCount = categories.filter(isActiveRow).length;
  const inactiveCount = categories.length - activeCount;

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
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const buildPayload = () => ({
    id: Number(formData.id) || 0,
    categoryType: formData.categoryType.trim(),
    isActive: Boolean(formData.isActive),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.categoryType.trim()) {
      setSubmitError('Category type is required.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await apiClient.post(API_ENDPOINTS.SAVE_PRODUCT_CATEGORY, buildPayload());
      const isEdit = Number(formData.id) > 0;
      showToast(isEdit ? 'Category updated successfully.' : 'Category created successfully.', 'success');
      setShowModal(false);
      fetchCategories();
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to save category';
      setSubmitError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="categories-page">
      <div className="page-header">
        <div>
          <h1>Categories</h1>
          <p>Manage product categories</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={18} />
            Add category
          </button>
        </div>
      </div>

      <div className="category-stats">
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
            <FolderTree size={20} />
          </div>
          <div>
            <span className="stat-number">{categories.length}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by category type…"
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
        <div className="categories-status">
          <Loader className="spin" size={28} />
          <span>Loading categories…</span>
        </div>
      )}
      {listError && !loading && <div className="categories-error">{listError}</div>}

      {!loading && !listError && (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageSlice.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="categories-empty-cell">No categories found.</td>
                  </tr>
                ) : (
                  pageSlice.map((c) => (
                    <tr key={c.id}>
                      <td>{c.id}</td>
                      <td className="category-type-cell">{c.categoryType || '—'}</td>
                      <td>
                        <span className={`status-pill ${isActiveRow(c) ? 'status-pill--on' : 'status-pill--off'}`}>
                          {isActiveRow(c) ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="actions-cell">
                          <button type="button" className="action-btn" title="Edit" onClick={() => openEdit(c)}>
                            <Edit2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <PaginationBar
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            filteredLength={filtered.length}
            itemsPerPage={itemsPerPage}
            entityLabel="categories"
          />
        </>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => !submitting && setShowModal(false)}>
          <div className="modal category-modal" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSubmit}>
              <div className="modal-header">
                <h2>{Number(formData.id) > 0 ? 'Edit category' : 'Add category'}</h2>
                <button type="button" className="close-btn" disabled={submitting} onClick={() => setShowModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body category-modal__body">
                {submitError && <div className="categories-form-error">{submitError}</div>}
                <div className="form-group">
                  <label htmlFor="cat-categoryType">Category type</label>
                  <input
                    id="cat-categoryType"
                    name="categoryType"
                    value={formData.categoryType}
                    onChange={handleChange}
                    placeholder="e.g. Grocery"
                    required
                  />
                </div>
                <div className="form-group">
                  <span className="form-group__legend">Status</span>
                  <div className="status-radio-row" role="radiogroup" aria-label="Category status">
                    <label className="status-radio">
                      <input
                        type="radio"
                        name="cat-isActive"
                        checked={formData.isActive === true}
                        onChange={() => setFormData((prev) => ({ ...prev, isActive: true }))}
                      />
                      <span>Active</span>
                    </label>
                    <label className="status-radio">
                      <input
                        type="radio"
                        name="cat-isActive"
                        checked={formData.isActive === false}
                        onChange={() => setFormData((prev) => ({ ...prev, isActive: false }))}
                      />
                      <span>Inactive</span>
                    </label>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" disabled={submitting} onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? <Loader className="spin" size={18} /> : null}
                  {Number(formData.id) > 0 ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
