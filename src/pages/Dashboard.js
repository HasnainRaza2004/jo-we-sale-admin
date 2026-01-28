import React from 'react';
import {
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Store,
  ArrowRight,
  MoreVertical
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import './Dashboard.css';

// Mock data for demonstration
const statsData = [
  { title: 'Total Users', value: '2,847', change: '+12%', trend: 'up', icon: Users, color: '#3498db' },
  { title: 'Total Products', value: '1,256', change: '+8%', trend: 'up', icon: Package, color: '#27ae60' },
  { title: 'Total Orders', value: '8,492', change: '+23%', trend: 'up', icon: ShoppingCart, color: '#9b59b6' },
  { title: 'Revenue', value: '$124,500', change: '-3%', trend: 'down', icon: DollarSign, color: '#f39c12' },
];

const salesData = [
  { name: 'Jan', sales: 4000, orders: 240 },
  { name: 'Feb', sales: 3000, orders: 198 },
  { name: 'Mar', sales: 5000, orders: 300 },
  { name: 'Apr', sales: 4500, orders: 280 },
  { name: 'May', sales: 6000, orders: 350 },
  { name: 'Jun', sales: 5500, orders: 320 },
  { name: 'Jul', sales: 7000, orders: 400 },
];

const categoryData = [
  { name: 'Electronics', value: 35, color: '#3498db' },
  { name: 'Clothing', value: 25, color: '#27ae60' },
  { name: 'Food', value: 20, color: '#f39c12' },
  { name: 'Home', value: 15, color: '#9b59b6' },
  { name: 'Other', value: 5, color: '#95a5a6' },
];

const recentOrders = [
  { id: '#ORD-001', customer: 'John Doe', product: 'Wireless Headphones', amount: '$79.99', status: 'Delivered', date: '2026-01-21' },
  { id: '#ORD-002', customer: 'Jane Smith', product: 'Smart Watch', amount: '$199.99', status: 'Processing', date: '2026-01-21' },
  { id: '#ORD-003', customer: 'Mike Johnson', product: 'Running Shoes', amount: '$89.99', status: 'Shipped', date: '2026-01-20' },
  { id: '#ORD-004', customer: 'Sarah Wilson', product: 'Laptop Bag', amount: '$49.99', status: 'Pending', date: '2026-01-20' },
  { id: '#ORD-005', customer: 'Tom Brown', product: 'Bluetooth Speaker', amount: '$59.99', status: 'Delivered', date: '2026-01-19' },
];

const topProducts = [
  { name: 'Wireless Headphones', sales: 245, revenue: '$19,555', image: '🎧' },
  { name: 'Smart Watch', sales: 189, revenue: '$37,811', image: '⌚' },
  { name: 'Running Shoes', sales: 167, revenue: '$15,025', image: '👟' },
  { name: 'Laptop Bag', sales: 142, revenue: '$7,098', image: '💼' },
];

const Dashboard = () => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'status-success';
      case 'Processing': return 'status-warning';
      case 'Shipped': return 'status-info';
      case 'Pending': return 'status-pending';
      default: return '';
    }
  };

  return (
    <div className="dashboard">
      {/* Page Header */}
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's what's happening with your store.</p>
        </div>
        <div className="header-actions">
          <select className="period-select">
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month" selected>This Month</option>
            <option value="year">This Year</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        {statsData.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
              <stat.icon size={24} />
            </div>
            <div className="stat-info">
              <span className="stat-title">{stat.title}</span>
              <span className="stat-value">{stat.value}</span>
              <span className={`stat-change ${stat.trend === 'up' ? 'positive' : 'negative'}`}>
                {stat.trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {stat.change} from last month
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        {/* Sales Chart */}
        <div className="chart-card sales-chart">
          <div className="chart-header">
            <h3>Sales Overview</h3>
            <button className="more-btn"><MoreVertical size={18} /></button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={salesData}>
              <defs>
                <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#b8860b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#b8860b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="name" stroke="#999" fontSize={12} />
              <YAxis stroke="#999" fontSize={12} />
              <Tooltip />
              <Area type="monotone" dataKey="sales" stroke="#b8860b" fill="url(#salesGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="chart-card category-chart">
          <div className="chart-header">
            <h3>Sales by Category</h3>
            <button className="more-btn"><MoreVertical size={18} /></button>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="category-legend">
            {categoryData.map((cat, index) => (
              <div key={index} className="legend-item">
                <span className="legend-color" style={{ backgroundColor: cat.color }}></span>
                <span className="legend-label">{cat.name}</span>
                <span className="legend-value">{cat.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tables Row */}
      <div className="tables-row">
        {/* Recent Orders */}
        <div className="table-card recent-orders">
          <div className="table-header">
            <h3>Recent Orders</h3>
            <a href="/orders" className="view-all">
              View All <ArrowRight size={16} />
            </a>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order, index) => (
                  <tr key={index}>
                    <td className="order-id">{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.product}</td>
                    <td className="amount">{order.amount}</td>
                    <td>
                      <span className={`status-badge ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products */}
        <div className="table-card top-products">
          <div className="table-header">
            <h3>Top Products</h3>
            <a href="/products" className="view-all">
              View All <ArrowRight size={16} />
            </a>
          </div>
          <div className="products-list">
            {topProducts.map((product, index) => (
              <div key={index} className="product-item">
                <div className="product-icon">{product.image}</div>
                <div className="product-info">
                  <span className="product-name">{product.name}</span>
                  <span className="product-sales">{product.sales} sales</span>
                </div>
                <div className="product-revenue">{product.revenue}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="quick-stats">
        <div className="quick-stat-card">
          <Store size={24} />
          <div>
            <span className="quick-stat-value">156</span>
            <span className="quick-stat-label">Active Shopkeepers</span>
          </div>
        </div>
        <div className="quick-stat-card">
          <Package size={24} />
          <div>
            <span className="quick-stat-value">89</span>
            <span className="quick-stat-label">Low Stock Items</span>
          </div>
        </div>
        <div className="quick-stat-card">
          <ShoppingCart size={24} />
          <div>
            <span className="quick-stat-value">42</span>
            <span className="quick-stat-label">Pending Orders</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
