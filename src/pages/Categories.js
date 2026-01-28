import React, { useState } from 'react';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  FolderTree
} from 'lucide-react';
import './Categories.css';

// Mock categories data
const mockCategories = [
  { id: 1, name: 'Electronics', description: 'Gadgets, devices and electronic items', products: 45, status: 'active', icon: '📱' },
  { id: 2, name: 'Clothing', description: 'Apparel, fashion and accessories', products: 78, status: 'active', icon: '👕' },
  { id: 3, name: 'Food', description: 'Groceries, snacks and beverages', products: 156, status: 'active', icon: '🍔' },
  { id: 4, name: 'Home & Garden', description: 'Furniture, decor and gardening supplies', products: 34, status: 'active', icon: '🏠' },
  { id: 5, name: 'Sports', description: 'Sports equipment and fitness gear', products: 23, status: 'active', icon: '⚽' },
  { id: 6, name: 'Books', description: 'Books, magazines and educational materials', products: 89, status: 'inactive', icon: '📚' },
  { id: 7, name: 'Toys', description: 'Toys, games and entertainment', products: 67, status: 'active', icon: '🎮' },
  { id: 8, name: 'Beauty', description: 'Cosmetics, skincare and personal care', products: 45, status: 'active', icon: '💄' },
];

const Categories = () => {
  const [categories, setCategories] = useState(mockCategories);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Filter categories
  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Pagination
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  const paginatedCategories = filteredCategories.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setShowModal(true);
  };

  const handleDelete = (categoryId) => {
    if (window.confirm('Are you sure you want to delete this category?')) {
      setCategories(categories.filter(c => c.id !== categoryId));
    }
  };

  const handleToggleStatus = (categoryId) => {
    setCategories(categories.map(cat => {
      if (cat.id === categoryId) {
        return { ...cat, status: cat.status === 'active' ? 'inactive' : 'active' };
      }
      return cat;
    }));
  };

  return (
    <div className="categories-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Categories</h1>
          <p>Manage product categories</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={() => { setSelectedCategory(null); setShowModal(true); }}>
            <Plus size={18} />
            Add Category
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="category-stats">
        <div className="stat-card">
          <FolderTree size={24} />
          <div>
            <span className="stat-number">{categories.length}</span>
            <span className="stat-label">Total Categories</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-number">{categories.filter(c => c.status === 'active').length}</span>
          <span className="stat-label">Active Categories</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{categories.reduce((acc, c) => acc + c.products, 0)}</span>
          <span className="stat-label">Total Products</span>
        </div>
      </div>

      {/* Search */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Categories Grid */}
      <div className="categories-grid">
        {paginatedCategories.map(category => (
          <div key={category.id} className="category-card">
            <div className="category-header">
              <div className="category-icon">{category.icon}</div>
              <div className="category-actions">
                <button className="action-btn" onClick={() => handleEdit(category)}>
                  <Edit2 size={16} />
                </button>
                <button className="action-btn delete" onClick={() => handleDelete(category.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <div className="category-info">
              <h3>{category.name}</h3>
              <p>{category.description}</p>
            </div>
            <div className="category-footer">
              <span className="products-count">{category.products} products</span>
              <span className={`status-badge ${category.status === 'active' ? 'status-active' : 'status-inactive'}`}>
                {category.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <span className="pagination-info">
            Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredCategories.length)} of {filteredCategories.length} categories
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
      )}

      {/* Category Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedCategory ? 'Edit Category' : 'Add New Category'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Category Name *</label>
                <input type="text" defaultValue={selectedCategory?.name || ''} placeholder="Enter category name" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows="3" defaultValue={selectedCategory?.description || ''} placeholder="Enter category description"></textarea>
              </div>
              <div className="form-group">
                <label>Icon (emoji)</label>
                <input type="text" defaultValue={selectedCategory?.icon || ''} placeholder="📦" maxLength="2" />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select defaultValue={selectedCategory?.status || 'active'}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary">{selectedCategory ? 'Save Changes' : 'Add Category'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Categories;
