import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Package,
  BarChart3,
  Loader,
  Upload,
  Store,
  FolderTree,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import apiClient from '../config/api';
import { API_ENDPOINTS } from '../config/constants';
import { PaginationBar } from '../components/PaginationBar';
import { getShopBranchesListEndpoint } from '../utils/currentUser';
import { Button, FormField, FormInput, FormRow, FormSelect, RadioGroup } from '../components/ui';
import './Users.css';
import './Products.css';

const STATUS_OPTIONS = [
  { value: true, label: 'Active' },
  { value: false, label: 'Inactive' },
];

const YES_NO_OPTIONS = [
  { value: 'true', label: 'Yes' },
  { value: 'false', label: 'No' },
];

const unwrapList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

const branchKey = (b) => Number(b.branchID ?? b.branchId) || 0;

/** API may return `taxAppilcable` (typo). */
const productTaxApplicable = (p) => p?.taxApplicable ?? p?.taxAppilcable ?? false;

/** Avoid broken <img> when API returns non-URL / binary-looking strings. */
const safeImageSrc = (image) => {
  if (image == null || typeof image !== 'string') return null;
  const t = image.trim();
  if (!t) return null;
  if (t.startsWith('http://') || t.startsWith('https://') || t.startsWith('data:image')) return t;
  if (t.length < 400 && /^[\x20-\x7E]+$/.test(t)) return t;
  return null;
};

const EMPTY_FORM = {
  productId: 0,
  branchId: '',
  productCode: '',
  name: '',
  price: '',
  categoryTypeId: '',
  stock: '',
  description: '',
  image: '',
  imageFile: null,
  status: true,
  tdDiscount: '',
  cost: '',
  taxApplicable: true,
  taxPercentage: '',
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const fileInputRef = useRef(null);
  const itemsPerPage = 5;

  const loadPageData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, bRes, cRes] = await Promise.all([
        apiClient.get(API_ENDPOINTS.GET_PRODUCTS),
        apiClient.get(getShopBranchesListEndpoint()),
        apiClient.get(API_ENDPOINTS.PRODUCT_CATEGORIES),
      ]);
      setProducts(unwrapList(pRes.data));
      setBranches(unwrapList(bRes.data));
      setCategories(unwrapList(cRes.data));
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to load products');
      setProducts([]);
      setBranches([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshProducts = useCallback(async () => {
    try {
      const { data } = await apiClient.get(API_ENDPOINTS.GET_PRODUCTS);
      setProducts(unwrapList(data));
    } catch {
      /* keep existing list */
    }
  }, []);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  const branchById = useMemo(() => {
    const m = new Map();
    branches.forEach((b) => {
      const id = branchKey(b);
      if (id) m.set(id, (b.branchName || `Branch #${id}`).trim());
    });
    return m;
  }, [branches]);

  const categoryById = useMemo(() => {
    const m = new Map();
    categories.forEach((c) => {
      const id = Number(c.id);
      if (id) m.set(id, (c.categoryType || `Category #${id}`).trim());
    });
    return m;
  }, [categories]);

  const branchLabel = (id) => {
    const n = Number(id);
    if (!n) return '—';
    return branchById.get(n) || `#${n}`;
  };

  const categoryLabel = (id) => {
    const n = Number(id);
    if (!n) return '—';
    return categoryById.get(n) || `#${n}`;
  };

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    const bid = Number(p.branchId);
    const cid = Number(p.categoryTypeId);
    const matchesSearch =
      !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.productCode || '').toLowerCase().includes(q) ||
      (p.branchName || '').toLowerCase().includes(q) ||
      (p.categoryType || '').toLowerCase().includes(q) ||
      branchLabel(bid).toLowerCase().includes(q) ||
      categoryLabel(cid).toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && p.status) ||
      (statusFilter === 'inactive' && !p.status);
    return matchesSearch && matchesStatus;
  });

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const activeCount = products.filter((p) => p.status).length;
  const inactiveCount = products.length - activeCount;

  const openAdd = () => {
    setFormData({ ...EMPTY_FORM });
    setImagePreview(null);
    setSubmitError(null);
    setShowModal(true);
  };

  const openEdit = (product) => {
    setFormData({
      productId: product.productId ?? product.id ?? 0,
      branchId: product.branchId != null && product.branchId !== '' ? String(product.branchId) : '',
      productCode: product.productCode ?? '',
      name: product.name ?? '',
      price: product.price ?? '',
      categoryTypeId:
        product.categoryTypeId != null && product.categoryTypeId !== '' ? String(product.categoryTypeId) : '',
      stock: product.stock ?? '',
      description: product.description ?? '',
      image: product.image ?? '',
      imageFile: null,
      status: product.status ?? true,
      tdDiscount: product.tdDiscount ?? '',
      cost: product.cost ?? '',
      taxApplicable: productTaxApplicable(product),
      taxPercentage: product.taxPercentage ?? '',
    });
    setImagePreview(safeImageSrc(product.image) || null);
    setSubmitError(null);
    setShowModal(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSelectChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value === 'true' }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormData((prev) => ({ ...prev, imageFile: file }));
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!Number(formData.branchId)) {
      setSubmitError('Please select a branch.');
      return;
    }
    if (!Number(formData.categoryTypeId)) {
      setSubmitError('Please select a category.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const fd = new FormData();
      fd.append('ProductId', formData.productId || 0);
      fd.append('BranchId', formData.branchId || 0);
      fd.append('ProductCode', formData.productCode);
      fd.append('Name', formData.name);
      fd.append('Price', formData.price || 0);
      fd.append('CategoryTypeId', formData.categoryTypeId || 0);
      fd.append('Stock', formData.stock || 0);
      fd.append('Description', formData.description);
      fd.append('Image', formData.image || '');
      if (formData.imageFile) {
        fd.append('ImageFile', formData.imageFile);
      }
      fd.append('Status', formData.status);
      fd.append('TDDiscount', formData.tdDiscount || 0);
      fd.append('Cost', formData.cost || 0);
      fd.append('TaxApplicable', formData.taxApplicable);
      fd.append('TaxPercentage', formData.taxPercentage || 0);

      await apiClient.post(API_ENDPOINTS.SAVE_PRODUCT, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setShowModal(false);
      await refreshProducts();
    } catch (err) {
      setSubmitError(err.response?.data?.message || err.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await apiClient.delete(API_ENDPOINTS.DELETE_PRODUCT(productId));
      await refreshProducts();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete product');
    }
  };

  const isEditing = formData.productId > 0;

  return (
    <div className="products-page">
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>Manage your product inventory</p>
        </div>
        <div className="header-actions">
          <Button variant="primary" icon={<Plus size={18} />} onClick={openAdd}>
            Add product
          </Button>
        </div>
      </div>

      <div className="product-stats">
        <div className="product-stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd', color: '#2196f3' }}>
            <Package size={20} />
          </div>
          <div>
            <span className="stat-number">{products.length}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
        <div className="product-stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9', color: '#4caf50' }}>
            <CheckCircle size={20} />
          </div>
          <div>
            <span className="stat-number">{activeCount}</span>
            <span className="stat-label">Active</span>
          </div>
        </div>
        <div className="product-stat-card">
          <div className="stat-icon" style={{ background: '#fce4ec', color: '#e91e63' }}>
            <XCircle size={20} />
          </div>
          <div>
            <span className="stat-number">{inactiveCount}</span>
            <span className="stat-label">Inactive</span>
          </div>
        </div>
        <div className="product-stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0', color: '#ff9800' }}>
            <BarChart3 size={20} />
          </div>
          <div>
            <span className="stat-number">
              {products.reduce((acc, p) => acc + (Number(p.price) || 0) * (Number(p.stock) || 0), 0).toFixed(0)}
            </span>
            <span className="stat-label">Inventory value</span>
          </div>
        </div>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, code, branch, or category…"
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
        <div className="products-status">
          <Loader className="spin" size={28} />
          <span>Loading products…</span>
        </div>
      )}
      {error && !loading && <div className="products-error">{error}</div>}

      {!loading && !error && (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Code</th>
                  <th>Branch</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Cost</th>
                  <th>Stock</th>
                  <th>Tax</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="empty-state">No products found.</td>
                  </tr>
                ) : (
                  paginatedProducts.map((product) => {
                    const pid = product.productId ?? product.id;
                    const imgSrc = safeImageSrc(product.image);
                    const taxOn = productTaxApplicable(product);
                    return (
                      <tr key={pid}>
                        <td>
                          <div className="product-cell">
                            <div className="product-image">
                              {imgSrc ? (
                                <img src={imgSrc} alt={product.name || 'Product'} className="product-thumb" />
                              ) : (
                                <Package size={20} aria-hidden />
                              )}
                            </div>
                            <span className="product-name">{product.name || '—'}</span>
                          </div>
                        </td>
                        <td className="sku-cell">{product.productCode || '—'}</td>
                        <td>
                          <span className="product-meta-cell">
                            <Store size={16} aria-hidden />
                            {product.branchName || branchLabel(product.branchId)}
                          </span>
                        </td>
                        <td>
                          <span className="product-meta-cell">
                            <FolderTree size={16} aria-hidden />
                            {product.categoryType || categoryLabel(product.categoryTypeId)}
                          </span>
                        </td>
                        <td className="price-cell">{Number(product.price || 0).toFixed(2)}</td>
                        <td>{Number(product.cost || 0).toFixed(2)}</td>
                        <td className="stock-cell">{product.stock ?? '—'}</td>
                        <td>{taxOn ? `${product.taxPercentage ?? 0}%` : '—'}</td>
                        <td>
                          <span className={`status-pill ${product.status ? 'status-pill--on' : 'status-pill--off'}`}>
                            {product.status ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button type="button" className="action-btn" title="Edit" onClick={() => openEdit(product)}>
                              <Edit2 size={16} />
                            </button>
                            <button type="button" className="action-btn delete" title="Delete" onClick={() => handleDelete(pid)}>
                              <Trash2 size={16} />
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
            filteredLength={filteredProducts.length}
            itemsPerPage={itemsPerPage}
            entityLabel="products"
          />
        </>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal product-modal" onClick={(e) => e.stopPropagation()}>
            <form onSubmit={handleSubmit}>
              <div className="modal-header">
                <h2>{isEditing ? 'Edit product' : 'Add product'}</h2>
                <button type="button" className="close-btn" onClick={() => setShowModal(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="modal-body">
                {submitError && <div className="form-error">{submitError}</div>}

                <FormRow cols={2}>
                  <FormInput
                    label="Name"
                    id="product-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Product name"
                    required
                  />
                  <FormInput
                    label="Product code"
                    id="product-code"
                    name="productCode"
                    value={formData.productCode}
                    onChange={handleChange}
                    placeholder="e.g. SKU-001"
                  />
                </FormRow>

                <FormRow cols={3}>
                  <FormInput
                    label="Price"
                    id="product-price"
                    type="number"
                    step="0.01"
                    min="0"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    required
                  />
                  <FormInput
                    label="Cost"
                    id="product-cost"
                    type="number"
                    step="0.01"
                    min="0"
                    name="cost"
                    value={formData.cost}
                    onChange={handleChange}
                    placeholder="0.00"
                  />
                  <FormInput
                    label="Stock"
                    id="product-stock"
                    type="number"
                    min="0"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="0"
                  />
                </FormRow>

                <FormRow cols={2}>
                  <FormSelect
                    label="Branch"
                    id="product-branchId"
                    name="branchId"
                    value={formData.branchId === '' || formData.branchId == null ? '' : String(formData.branchId)}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    placeholder={loading ? 'Loading…' : 'Select branch…'}
                    options={branches
                      .filter((b) => branchKey(b) > 0)
                      .map((b) => {
                        const id = branchKey(b);
                        return {
                          value: String(id),
                          label: (b.branchName || `Branch #${id}`).trim(),
                        };
                      })}
                  />
                  <FormSelect
                    label="Category"
                    id="product-categoryTypeId"
                    name="categoryTypeId"
                    value={formData.categoryTypeId === '' || formData.categoryTypeId == null ? '' : String(formData.categoryTypeId)}
                    onChange={handleChange}
                    required
                    disabled={loading}
                    placeholder={loading ? 'Loading…' : 'Select category…'}
                    options={categories
                      .filter((c) => Number(c.id) > 0)
                      .map((c) => {
                        const id = Number(c.id);
                        const active = c.isActive !== false && c.isActive !== 'false';
                        const type = (c.categoryType || `Category #${id}`).trim();
                        return {
                          value: String(id),
                          label: `${type}${active ? '' : ' (inactive)'}`,
                        };
                      })}
                  />
                </FormRow>

                <FormRow cols={2}>
                  <FormInput
                    label="Discount"
                    id="product-discount"
                    type="number"
                    step="0.01"
                    min="0"
                    name="tdDiscount"
                    value={formData.tdDiscount}
                    onChange={handleChange}
                    placeholder="0"
                  />
                  <RadioGroup
                    label="Status"
                    name="product-status"
                    ariaLabel="Product status"
                    value={formData.status === true || formData.status === 'true'}
                    options={STATUS_OPTIONS}
                    onChange={(v) => setFormData((prev) => ({ ...prev, status: v }))}
                  />
                </FormRow>

                <FormRow cols={2}>
                  <FormSelect
                    label="Tax applicable"
                    id="product-taxApplicable"
                    name="taxApplicable"
                    value={String(formData.taxApplicable)}
                    onChange={handleSelectChange}
                    options={YES_NO_OPTIONS}
                    placeholder={null}
                  />
                  <FormInput
                    label="Tax percentage"
                    id="product-taxPct"
                    type="number"
                    step="0.01"
                    min="0"
                    name="taxPercentage"
                    value={formData.taxPercentage}
                    onChange={handleChange}
                    placeholder="0"
                    disabled={!formData.taxApplicable}
                  />
                </FormRow>

                <FormField label="Description" htmlFor="product-desc">
                  <textarea
                    id="product-desc"
                    rows={3}
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Product description"
                  />
                </FormField>

                <FormField label="Product image" htmlFor="product-file-input">
                  <input type="hidden" name="imageFile" />
                  <div
                    className="image-upload"
                    role="button"
                    tabIndex={0}
                    aria-label="Upload product image"
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
                  >
                    {imagePreview ? (
                      <img src={imagePreview} alt="" className="image-upload-preview" />
                    ) : (
                      <>
                        <Upload size={24} />
                        <span>Click to upload image</span>
                        <span className="upload-hint">PNG, JPG up to 5 MB</span>
                      </>
                    )}
                  </div>
                  <input
                    id="product-file-input"
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleFileChange}
                  />
                </FormField>
              </div>

              <div className="modal-footer">
                <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary" loading={submitting}>
                  {isEditing ? 'Save changes' : 'Add product'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
