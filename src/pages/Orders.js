import React, { useState } from 'react';
import {
  Search,
  Filter,
  Eye,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Calendar,
  MapPin,
  User
} from 'lucide-react';
import './Orders.css';

// Mock orders data
const mockOrders = [
  { 
    id: 'ORD-001', 
    customer: 'John Doe', 
    email: 'john@example.com',
    items: 3, 
    total: 249.97, 
    status: 'delivered', 
    payment: 'paid',
    date: '2026-01-21',
    address: '123 Main St, Cape Town'
  },
  { 
    id: 'ORD-002', 
    customer: 'Jane Smith', 
    email: 'jane@example.com',
    items: 1, 
    total: 199.99, 
    status: 'processing', 
    payment: 'paid',
    date: '2026-01-21',
    address: '456 Oak Ave, Johannesburg'
  },
  { 
    id: 'ORD-003', 
    customer: 'Mike Johnson', 
    email: 'mike@example.com',
    items: 2, 
    total: 169.98, 
    status: 'shipped', 
    payment: 'paid',
    date: '2026-01-20',
    address: '789 Pine Rd, Durban'
  },
  { 
    id: 'ORD-004', 
    customer: 'Sarah Wilson', 
    email: 'sarah@example.com',
    items: 4, 
    total: 329.96, 
    status: 'pending', 
    payment: 'pending',
    date: '2026-01-20',
    address: '321 Elm St, Pretoria'
  },
  { 
    id: 'ORD-005', 
    customer: 'Tom Brown', 
    email: 'tom@example.com',
    items: 1, 
    total: 59.99, 
    status: 'cancelled', 
    payment: 'refunded',
    date: '2026-01-19',
    address: '654 Cedar Ln, Bloemfontein'
  },
  { 
    id: 'ORD-006', 
    customer: 'Emily Davis', 
    email: 'emily@example.com',
    items: 2, 
    total: 149.98, 
    status: 'delivered', 
    payment: 'paid',
    date: '2026-01-19',
    address: '987 Birch Blvd, Port Elizabeth'
  },
];

const Orders = () => {
  const [orders, setOrders] = useState(mockOrders);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Filter orders
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          order.customer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleViewOrder = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const handleUpdateStatus = (orderId, newStatus) => {
    setOrders(orders.map(order => 
      order.id === orderId ? { ...order, status: newStatus } : order
    ));
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered': return <CheckCircle size={16} />;
      case 'shipped': return <Truck size={16} />;
      case 'processing': return <Package size={16} />;
      case 'pending': return <Clock size={16} />;
      case 'cancelled': return <XCircle size={16} />;
      default: return null;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered': return 'status-delivered';
      case 'shipped': return 'status-shipped';
      case 'processing': return 'status-processing';
      case 'pending': return 'status-pending';
      case 'cancelled': return 'status-cancelled';
      default: return '';
    }
  };

  const getPaymentColor = (payment) => {
    switch (payment) {
      case 'paid': return 'payment-paid';
      case 'pending': return 'payment-pending';
      case 'refunded': return 'payment-refunded';
      default: return '';
    }
  };

  return (
    <div className="orders-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Orders</h1>
          <p>Manage and track all customer orders</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary">
            <Download size={18} />
            Export
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="order-stats">
        <div className="order-stat-card">
          <div className="stat-icon pending-bg">
            <Clock size={24} />
          </div>
          <div>
            <span className="stat-number">{orders.filter(o => o.status === 'pending').length}</span>
            <span className="stat-label">Pending</span>
          </div>
        </div>
        <div className="order-stat-card">
          <div className="stat-icon processing-bg">
            <Package size={24} />
          </div>
          <div>
            <span className="stat-number">{orders.filter(o => o.status === 'processing').length}</span>
            <span className="stat-label">Processing</span>
          </div>
        </div>
        <div className="order-stat-card">
          <div className="stat-icon shipped-bg">
            <Truck size={24} />
          </div>
          <div>
            <span className="stat-number">{orders.filter(o => o.status === 'shipped').length}</span>
            <span className="stat-label">Shipped</span>
          </div>
        </div>
        <div className="order-stat-card">
          <div className="stat-icon delivered-bg">
            <CheckCircle size={24} />
          </div>
          <div>
            <span className="stat-number">{orders.filter(o => o.status === 'delivered').length}</span>
            <span className="stat-label">Delivered</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by order ID or customer..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <Filter size={18} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders.map(order => (
              <tr key={order.id}>
                <td className="order-id">{order.id}</td>
                <td>
                  <div className="customer-cell">
                    <span className="customer-name">{order.customer}</span>
                    <span className="customer-email">{order.email}</span>
                  </div>
                </td>
                <td className="items-cell">{order.items} items</td>
                <td className="total-cell">${order.total.toFixed(2)}</td>
                <td>
                  <span className={`payment-badge ${getPaymentColor(order.payment)}`}>
                    {order.payment}
                  </span>
                </td>
                <td>
                  <span className={`status-badge-order ${getStatusColor(order.status)}`}>
                    {getStatusIcon(order.status)}
                    {order.status}
                  </span>
                </td>
                <td className="date-cell">
                  <Calendar size={14} />
                  {order.date}
                </td>
                <td>
                  <div className="actions-cell">
                    <button className="action-btn" title="View Details" onClick={() => handleViewOrder(order)}>
                      <Eye size={16} />
                    </button>
                    <select 
                      className="status-select"
                      value={order.status}
                      onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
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
          Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredOrders.length)} of {filteredOrders.length} orders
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

      {/* Order Details Modal */}
      {showModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal order-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order Details - {selectedOrder.id}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="order-detail-grid">
                <div className="detail-section">
                  <h3>
                    <User size={18} />
                    Customer Information
                  </h3>
                  <div className="detail-content">
                    <p><strong>Name:</strong> {selectedOrder.customer}</p>
                    <p><strong>Email:</strong> {selectedOrder.email}</p>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>
                    <MapPin size={18} />
                    Shipping Address
                  </h3>
                  <div className="detail-content">
                    <p>{selectedOrder.address}</p>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>
                    <Package size={18} />
                    Order Summary
                  </h3>
                  <div className="detail-content">
                    <p><strong>Items:</strong> {selectedOrder.items}</p>
                    <p><strong>Total:</strong> ${selectedOrder.total.toFixed(2)}</p>
                    <p><strong>Payment:</strong> <span className={`payment-badge ${getPaymentColor(selectedOrder.payment)}`}>{selectedOrder.payment}</span></p>
                    <p><strong>Status:</strong> <span className={`status-badge-order ${getStatusColor(selectedOrder.status)}`}>{selectedOrder.status}</span></p>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>
                    <Calendar size={18} />
                    Timeline
                  </h3>
                  <div className="detail-content">
                    <p><strong>Order Date:</strong> {selectedOrder.date}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Close</button>
              <button className="btn btn-primary">Print Invoice</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
