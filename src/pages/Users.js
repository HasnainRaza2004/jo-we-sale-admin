import React, { useState } from 'react';
import {
  Search,
  Filter,
  Plus,
  Edit2,
  Trash2,
  MoreVertical,
  Mail,
  Phone,
  Calendar,
  UserCheck,
  UserX,
  Download,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import './Users.css';

// Mock data for users
const mockUsers = [
  { id: 1, name: 'John Doe', email: 'john@example.com', phone: '+27 82 123 4567', role: 'user', status: 'active', orders: 12, spent: '$1,245.00', joinDate: '2025-06-15' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', phone: '+27 83 234 5678', role: 'user', status: 'active', orders: 8, spent: '$890.50', joinDate: '2025-07-20' },
  { id: 3, name: 'Mike Johnson', email: 'mike@example.com', phone: '+27 84 345 6789', role: 'user', status: 'inactive', orders: 3, spent: '$245.00', joinDate: '2025-08-10' },
  { id: 4, name: 'Sarah Wilson', email: 'sarah@example.com', phone: '+27 85 456 7890', role: 'user', status: 'active', orders: 24, spent: '$3,120.00', joinDate: '2025-05-05' },
  { id: 5, name: 'Tom Brown', email: 'tom@example.com', phone: '+27 86 567 8901', role: 'user', status: 'blocked', orders: 1, spent: '$89.00', joinDate: '2025-09-01' },
  { id: 6, name: 'Emily Davis', email: 'emily@example.com', phone: '+27 87 678 9012', role: 'user', status: 'active', orders: 15, spent: '$1,890.00', joinDate: '2025-04-12' },
  { id: 7, name: 'Chris Lee', email: 'chris@example.com', phone: '+27 88 789 0123', role: 'user', status: 'active', orders: 6, spent: '$567.00', joinDate: '2025-10-08' },
  { id: 8, name: 'Anna Martinez', email: 'anna@example.com', phone: '+27 89 890 1234', role: 'user', status: 'inactive', orders: 0, spent: '$0.00', joinDate: '2026-01-05' },
];

const Users = () => {
  const [users, setUsers] = useState(mockUsers);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter users
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleEdit = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const handleDelete = (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  const handleToggleStatus = (userId) => {
    setUsers(users.map(user => {
      if (user.id === userId) {
        return { ...user, status: user.status === 'active' ? 'inactive' : 'active' };
      }
      return user;
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'status-active';
      case 'inactive': return 'status-inactive';
      case 'blocked': return 'status-blocked';
      default: return '';
    }
  };

  return (
    <div className="users-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Users</h1>
          <p>Manage all registered users in the system</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary">
            <Download size={18} />
            Export
          </button>
          <button className="btn btn-primary" onClick={() => { setSelectedUser(null); setShowModal(true); }}>
            <Plus size={18} />
            Add User
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <Filter size={18} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="user-stats">
        <div className="user-stat-card">
          <span className="stat-number">{users.length}</span>
          <span className="stat-label">Total Users</span>
        </div>
        <div className="user-stat-card">
          <span className="stat-number">{users.filter(u => u.status === 'active').length}</span>
          <span className="stat-label">Active Users</span>
        </div>
        <div className="user-stat-card">
          <span className="stat-number">{users.filter(u => u.status === 'inactive').length}</span>
          <span className="stat-label">Inactive Users</span>
        </div>
        <div className="user-stat-card">
          <span className="stat-number">{users.filter(u => u.orders > 10).length}</span>
          <span className="stat-label">Power Users</span>
        </div>
      </div>

      {/* Users Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Contact</th>
              <th>Orders</th>
              <th>Total Spent</th>
              <th>Status</th>
              <th>Join Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedUsers.map(user => (
              <tr key={user.id}>
                <td>
                  <div className="user-cell">
                    <div className="user-avatar">
                      {user.name.charAt(0)}
                    </div>
                    <div className="user-info">
                      <span className="user-name">{user.name}</span>
                      <span className="user-role">{user.role}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="contact-cell">
                    <span className="contact-item">
                      <Mail size={14} /> {user.email}
                    </span>
                    <span className="contact-item">
                      <Phone size={14} /> {user.phone}
                    </span>
                  </div>
                </td>
                <td className="orders-cell">{user.orders}</td>
                <td className="spent-cell">{user.spent}</td>
                <td>
                  <span className={`status-badge ${getStatusColor(user.status)}`}>
                    {user.status}
                  </span>
                </td>
                <td>
                  <span className="date-cell">
                    <Calendar size={14} /> {user.joinDate}
                  </span>
                </td>
                <td>
                  <div className="actions-cell">
                    <button className="action-btn" title="Edit" onClick={() => handleEdit(user)}>
                      <Edit2 size={16} />
                    </button>
                    <button 
                      className="action-btn" 
                      title={user.status === 'active' ? 'Deactivate' : 'Activate'}
                      onClick={() => handleToggleStatus(user.id)}
                    >
                      {user.status === 'active' ? <UserX size={16} /> : <UserCheck size={16} />}
                    </button>
                    <button className="action-btn delete" title="Delete" onClick={() => handleDelete(user.id)}>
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
          Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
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

      {/* User Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedUser ? 'Edit User' : 'Add New User'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" defaultValue={selectedUser?.name || ''} placeholder="Enter full name" />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" defaultValue={selectedUser?.email || ''} placeholder="Enter email address" />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input type="tel" defaultValue={selectedUser?.phone || ''} placeholder="Enter phone number" />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select defaultValue={selectedUser?.status || 'active'}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="blocked">Blocked</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary">{selectedUser ? 'Save Changes' : 'Add User'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
