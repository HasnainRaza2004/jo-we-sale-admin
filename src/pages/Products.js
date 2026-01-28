import React, { useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
  Image as ImageIcon,
  Package,
  DollarSign,
  BarChart3
} from 'lucide-react';
import './Products.css';

// Mock products data
const mockProducts = [
  { id: 1, name: 'Wireless Headphones', category: 'Electronics', price: 79.99, stock: 45, status: 'active', sales: 234, image: '🎧', sku: 'WH-001' },
  { id: 2, name: 'Smart Watch', category: 'Electronics', price: 199.99, stock: 12, status: 'active', sales: 189, image: '⌚', sku: 'SW-002' },
  { id: 3, name: 'Running Shoes', category: 'Clothing', price: 89.99, stock: 0, status: 'out_of_stock', sales: 156, image: '👟', sku: 'RS-003' },
  { id: 4, name: 'Laptop Bag', category: 'Other', price: 49.99, stock: 78, status: 'active', sales: 98, image: '💼', sku: 'LB-004' },
  { id: 5, name: 'Bluetooth Speaker', category: 'Electronics', price: 59.99, stock: 5, status: 'low_stock', sales: 267, image: '🔊', sku: 'BS-005' },
  { id: 6, name: 'Coffee Maker', category: 'Home', price: 129.99, stock: 34, status: 'active', sales: 145, image: '☕', sku: 'CM-006' },
  { id: 7, name: 'Yoga Mat', category: 'Sports', price: 29.99, stock: 89, status: 'active', sales: 312, image: '🧘', sku: 'YM-007' },
  { id: 8, name: 'Gaming Mouse', category: 'Electronics', price: 69.99, stock: 2, status: 'low_stock', sales: 178, image: '🖱️', sku: 'GM-008' },
];

const categories = ['All', 'Electronics', 'Clothing', 'Food', 'Home', 'Sports', 'Other'];

const Products = () => {
  const [products, setProducts] = useState(mockProducts);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter products
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          product.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || product.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || product.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const handleDelete = (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts(products.filter(p => p.id !== productId));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'status-active';
      case 'low_stock': return 'status-warning';
      case 'out_of_stock': return 'status-danger';
      default: return '';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'active': return 'Active';
      case 'low_stock': return 'Low Stock';
      case 'out_of_stock': return 'Out of Stock';
      default: return status;
    }
  };

  return (
    <div className="products-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>Manage your product inventory</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary">
            <Download size={18} />
            Export
          </button>
          <button className="btn btn-primary" onClick={() => { setSelectedProduct(null); setShowModal(true); }}>
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="product-stats">
        <div className="product-stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <Package size={24} color="#2196f3" />
          </div>
          <div>
            <span className="stat-number">{products.length}</span>
            <span className="stat-label">Total Products</span>
          </div>
        </div>
        <div className="product-stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <DollarSign size={24} color="#4caf50" />
          </div>
          <div>
            <span className="stat-number">${products.reduce((acc, p) => acc + (p.price * p.stock), 0).toFixed(0)}</span>
            <span className="stat-label">Inventory Value</span>
          </div>
        </div>
        <div className="product-stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <BarChart3 size={24} color="#ff9800" />
          </div>
          <div>
            <span className="stat-number">{products.filter(p => p.status === 'low_stock').length}</span>
            <span className="stat-label">Low Stock Items</span>
          </div>
        </div>
        <div className="product-stat-card">
          <div className="stat-icon" style={{ background: '#fce4ec' }}>
            <Package size={24} color="#e91e63" />
          </div>
          <div>
            <span className="stat-number">{products.filter(p => p.status === 'out_of_stock').length}</span>
            <span className="stat-label">Out of Stock</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Products Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Sales</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedProducts.map(product => (
              <tr key={product.id}>
                <td>
                  <div className="product-cell">
                    <div className="product-image">
                      {product.image}
                    </div>
                    <span className="product-name">{product.name}</span>
                  </div>
                </td>
                <td className="sku-cell">{product.sku}</td>
                <td>
                  <span className="category-badge">{product.category}</span>
                </td>
                <td className="price-cell">${product.price.toFixed(2)}</td>
                <td className="stock-cell">{product.stock}</td>
                <td className="sales-cell">{product.sales}</td>
                <td>
                  <span className={`status-badge ${getStatusColor(product.status)}`}>
                    {getStatusLabel(product.status)}
                  </span>
                </td>
                <td>
                  <div className="actions-cell">
                    <button className="action-btn" title="View" onClick={() => handleEdit(product)}>
                      <Eye size={16} />
                    </button>
                    <button className="action-btn" title="Edit" onClick={() => handleEdit(product)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="action-btn delete" title="Delete" onClick={() => handleDelete(product.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <span className="pagination-info">
          Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredProducts.length)} of {filteredProducts.length} products
        </span>
        <div className="pagination-controls">
          <button 
            className="pagination-btn" 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            <ChevronLeft size={18} />
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              className={`pagination-btn ${currentPage === i + 1 ? 'active' : ''}`}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button 
            className="pagination-btn" 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Product Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal product-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input type="text" defaultValue={selectedProduct?.name || ''} placeholder="Enter product name" />
                </div>
                <div className="form-group">
                  <label>SKU *</label>
                  <input type="text" defaultValue={selectedProduct?.sku || ''} placeholder="Enter SKU" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category *</label>
                  <select defaultValue={selectedProduct?.category || ''}>
                    <option value="">Select category</option>
                    {categories.slice(1).map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select defaultValue={selectedProduct?.status || 'active'}>
                    <option value="active">Active</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price ($) *</label>
                  <input type="number" step="0.01" defaultValue={selectedProduct?.price || ''} placeholder="0.00" />
                </div>
                <div className="form-group">
                  <label>Stock Quantity *</label>
                  <input type="number" defaultValue={selectedProduct?.stock || ''} placeholder="0" />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows="3" placeholder="Enter product description"></textarea>
              </div>
              <div className="form-group">
                <label>Product Image</label>
                <div className="image-upload">
                  <ImageIcon size={24} />
                  <span>Click to upload or drag and drop</span>
                  <span className="upload-hint">PNG, JPG up to 5MB</span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary">{selectedProduct ? 'Save Changes' : 'Add Product'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
