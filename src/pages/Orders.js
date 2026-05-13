import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  Eye,
  Download,
  Plus,
  X,
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Calendar,
  MapPin,
  User,
  Loader
} from 'lucide-react';
import './Orders.css';
import { PaginationBar } from '../components/PaginationBar';
import { Button } from '../components/ui';
import apiClient from '../config/api';
import { API_ENDPOINTS } from '../config/constants';
import { getCurrentUserId, isCurrentUserShopAdmin } from '../utils/currentUser';
import CreateOrderModal from './CreateOrderModal';

const unwrapList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

/** API field names vary; normalize to the shape the existing UI renders. */
const normalizeOrder = (o) => {
  const rawStatus = o.status ?? o.orderStatus ?? o.statusName ?? 'pending';
  const rawPayment = o.payment ?? o.paymentStatus ?? (o.isPaid ? 'paid' : 'pending');
  const rawDate = o.date ?? o.orderDate ?? o.createdOn ?? o.createdAt ?? '';
  return {
    id: o.id ?? o.orderId ?? o.orderNumber ?? '—',
    customer: o.customer ?? o.custName ?? o.customerName ?? '—',
    email: o.email ?? o.customerEmail ?? '',
    items: Number(o.items ?? o.itemsCount ?? o.totalItems ?? 0) || 0,
    total: Number(o.total ?? o.totalAmount ?? o.grandTotal ?? 0) || 0,
    status: String(rawStatus).toLowerCase(),
    payment: String(rawPayment).toLowerCase(),
    date: typeof rawDate === 'string' ? rawDate.slice(0, 10) : '',
    address: o.address ?? o.shippingAddress ?? '',
  };
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const canCreateOrder = isCurrentUserShopAdmin();

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const userId = getCurrentUserId();
      const url =
        isCurrentUserShopAdmin() && userId > 0
          ? API_ENDPOINTS.ORDERS_BY_USER(userId)
          : API_ENDPOINTS.ORDERS;
      const { data } = await apiClient.get(url);
      setOrders(unwrapList(data).map(normalizeOrder));
    } catch (e) {
      setListError(e.response?.data?.message || e.message || 'Failed to load orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const filteredOrders = orders.filter(order => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      String(order.id).toLowerCase().includes(q) ||
      String(order.customer).toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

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
          {canCreateOrder && (
            <Button
              variant="primary"
              icon={<Plus size={18} />}
              onClick={() => setShowCreateModal(true)}
            >
              Create order
            </Button>
          )}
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
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
          />
        </div>

        <div className="filter-group">
          <Filter size={18} />
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading && (
        <div className="orders-status" style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '16px 0' }}>
          <Loader className="spin" size={20} />
          <span>Loading orders…</span>
        </div>
      )}
      {listError && !loading && (
        <div className="orders-error" style={{ color: '#c62828', padding: '12px 0' }}>{listError}</div>
      )}

      {/* Orders Table */}
      {!loading && !listError && (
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
            {paginatedOrders.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 24, color: '#777' }}>No orders found.</td></tr>
            ) : paginatedOrders.map(order => (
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
      )}

      {!loading && !listError && (
      <PaginationBar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        filteredLength={filteredOrders.length}
        itemsPerPage={itemsPerPage}
        entityLabel="orders"
      />
      )}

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

      <CreateOrderModal
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={() => {
          setShowCreateModal(false);
          fetchOrders();
        }}
      />
    </div>
  );
};

export default Orders;
