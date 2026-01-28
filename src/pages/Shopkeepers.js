import React, { useState } from 'react';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Store,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  Phone,
  MapPin,
  Package
} from 'lucide-react';
import './Shopkeepers.css';

// Mock shopkeepers data
const mockShopkeepers = [
  { 
    id: 1, 
    name: 'Ahmed Store', 
    owner: 'Ahmed Khan',
    email: 'ahmed@store.com', 
    phone: '+27 82 123 4567',
    address: '123 Market St, Cape Town',
    status: 'approved',
    products: 45,
    sales: '$12,450',
    joinDate: '2025-06-15'
  },
  { 
    id: 2, 
    name: 'Fashion Hub', 
    owner: 'Priya Patel',
    email: 'priya@fashionhub.com', 
    phone: '+27 83 234 5678',
    address: '456 Mall Rd, Johannesburg',
    status: 'approved',
    products: 89,
    sales: '$34,890',
    joinDate: '2025-07-20'
  },
  { 
    id: 3, 
    name: 'Tech World', 
    owner: 'John Smith',
    email: 'john@techworld.com', 
    phone: '+27 84 345 6789',
    address: '789 Tech Park, Durban',
    status: 'pending',
    products: 0,
    sales: '$0',
    joinDate: '2026-01-18'
  },
  { 
    id: 4, 
    name: 'Fresh Foods', 
    owner: 'Maria Garcia',
    email: 'maria@freshfoods.com', 
    phone: '+27 85 456 7890',
    address: '321 Food Lane, Pretoria',
    status: 'approved',
    products: 156,
    sales: '$67,230',
    joinDate: '2025-05-05'
  },
  { 
    id: 5, 
    name: 'Sports Gear', 
    owner: 'David Lee',
    email: 'david@sportsgear.com', 
    phone: '+27 86 567 8901',
    address: '654 Sports Ave, Bloemfontein',
    status: 'rejected',
    products: 0,
    sales: '$0',
    joinDate: '2026-01-10'
  },
  { 
    id: 6, 
    name: 'Home Decor', 
    owner: 'Sarah Johnson',
    email: 'sarah@homedecor.com', 
    phone: '+27 87 678 9012',
    address: '987 Decor St, PE',
    status: 'pending',
    products: 0,
    sales: '$0',
    joinDate: '2026-01-19'
  },
];

const Shopkeepers = () => {
  const [shopkeepers, setShopkeepers] = useState(mockShopkeepers);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedShopkeeper, setSelectedShopkeeper] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter shopkeepers
  const filteredShopkeepers = shopkeepers.filter(shop => {
    const matchesSearch = shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          shop.owner.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || shop.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredShopkeepers.length / itemsPerPage);
  const paginatedShopkeepers = filteredShopkeepers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleView = (shopkeeper) => {
    setSelectedShopkeeper(shopkeeper);
    setShowModal(true);
  };

  const handleApprove = (shopkeeperId) => {
    setShopkeepers(shopkeepers.map(shop => 
      shop.id === shopkeeperId ? { ...shop, status: 'approved' } : shop
    ));
  };

  const handleReject = (shopkeeperId) => {
    if (window.confirm('Are you sure you want to reject this shopkeeper?')) {
      setShopkeepers(shopkeepers.map(shop => 
        shop.id === shopkeeperId ? { ...shop, status: 'rejected' } : shop
      ));
    }
  };

  const handleDelete = (shopkeeperId) => {
    if (window.confirm('Are you sure you want to delete this shopkeeper?')) {
      setShopkeepers(shopkeepers.filter(s => s.id !== shopkeeperId));
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'approved': return <CheckCircle size={14} />;
      case 'pending': return <Clock size={14} />;
      case 'rejected': return <XCircle size={14} />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'status-approved';
      case 'pending': return 'status-pending';
      case 'rejected': return 'status-rejected';
      default: return '';
    }
  };

  return (
    <div className="shopkeepers-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Shopkeepers</h1>
          <p>Manage shopkeeper accounts and approvals</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="shopkeeper-stats">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9', color: '#4caf50' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <span className="stat-number">{shopkeepers.filter(s => s.status === 'approved').length}</span>
            <span className="stat-label">Approved</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0', color: '#ff9800' }}>
            <Clock size={24} />
          </div>
          <div>
            <span className="stat-number">{shopkeepers.filter(s => s.status === 'pending').length}</span>
            <span className="stat-label">Pending Approval</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fce4ec', color: '#e91e63' }}>
            <XCircle size={24} />
          </div>
          <div>
            <span className="stat-number">{shopkeepers.filter(s => s.status === 'rejected').length}</span>
            <span className="stat-label">Rejected</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd', color: '#2196f3' }}>
            <Store size={24} />
          </div>
          <div>
            <span className="stat-number">{shopkeepers.length}</span>
            <span className="stat-label">Total Shopkeepers</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search shopkeepers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Shopkeepers Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Store</th>
              <th>Owner</th>
              <th>Contact</th>
              <th>Products</th>
              <th>Sales</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedShopkeepers.map(shop => (
              <tr key={shop.id}>
                <td>
                  <div className="store-cell">
                    <div className="store-avatar">
                      <Store size={20} />
                    </div>
                    <span className="store-name">{shop.name}</span>
                  </div>
                </td>
                <td className="owner-cell">{shop.owner}</td>
                <td>
                  <div className="contact-cell">
                    <span><Mail size={14} /> {shop.email}</span>
                    <span><Phone size={14} /> {shop.phone}</span>
                  </div>
                </td>
                <td className="products-cell">{shop.products}</td>
                <td className="sales-cell">{shop.sales}</td>
                <td>
                  <span className={`status-badge-shop ${getStatusColor(shop.status)}`}>
                    {getStatusIcon(shop.status)}
                    {shop.status}
                  </span>
                </td>
                <td>
                  <div className="actions-cell">
                    <button className="action-btn" title="View" onClick={() => handleView(shop)}>
                      <Eye size={16} />
                    </button>
                    {shop.status === 'pending' && (
                      <>
                        <button className="action-btn approve" title="Approve" onClick={() => handleApprove(shop.id)}>
                          <CheckCircle size={16} />
                        </button>
                        <button className="action-btn reject" title="Reject" onClick={() => handleReject(shop.id)}>
                          <XCircle size={16} />
                        </button>
                      </>
                    )}
                    <button className="action-btn delete" title="Delete" onClick={() => handleDelete(shop.id)}>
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
          Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredShopkeepers.length)} of {filteredShopkeepers.length} shopkeepers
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

      {/* Shopkeeper Details Modal */}
      {showModal && selectedShopkeeper && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal shopkeeper-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Shopkeeper Details</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="shopkeeper-profile">
                <div className="profile-header">
                  <div className="profile-avatar">
                    <Store size={32} />
                  </div>
                  <div>
                    <h3>{selectedShopkeeper.name}</h3>
                    <span className={`status-badge-shop ${getStatusColor(selectedShopkeeper.status)}`}>
                      {getStatusIcon(selectedShopkeeper.status)}
                      {selectedShopkeeper.status}
                    </span>
                  </div>
                </div>

                <div className="profile-details">
                  <div className="detail-item">
                    <span className="detail-label">Owner</span>
                    <span className="detail-value">{selectedShopkeeper.owner}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label"><Mail size={14} /> Email</span>
                    <span className="detail-value">{selectedShopkeeper.email}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label"><Phone size={14} /> Phone</span>
                    <span className="detail-value">{selectedShopkeeper.phone}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label"><MapPin size={14} /> Address</span>
                    <span className="detail-value">{selectedShopkeeper.address}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label"><Package size={14} /> Products</span>
                    <span className="detail-value">{selectedShopkeeper.products}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Total Sales</span>
                    <span className="detail-value">{selectedShopkeeper.sales}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Joined</span>
                    <span className="detail-value">{selectedShopkeeper.joinDate}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Close</button>
              {selectedShopkeeper.status === 'pending' && (
                <>
                  <button className="btn btn-danger" onClick={() => { handleReject(selectedShopkeeper.id); setShowModal(false); }}>Reject</button>
                  <button className="btn btn-primary" onClick={() => { handleApprove(selectedShopkeeper.id); setShowModal(false); }}>Approve</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shopkeepers;
