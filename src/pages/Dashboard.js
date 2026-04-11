/**
 * Dashboard content is stat cards only (no charts, tables, or quick-stats blocks).
 * Navigation to other sections stays in Layout — this file only controls the dashboard page body.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { isSuperAdmin } from '../utils/roles';
import {
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Store,
  UserCircle,
  GitBranch,
  ShoppingBag,
} from 'lucide-react';
import apiClient from '../config/api';
import { API_ENDPOINTS } from '../config/constants';
import './Dashboard.css';

const shopStats = [
  { title: 'My products', value: '48', change: '+4%', trend: 'up', icon: Package, color: '#27ae60' },
  { title: 'My orders', value: '326', change: '+11%', trend: 'up', icon: ShoppingCart, color: '#9b59b6' },
  { title: 'Shop revenue', value: '$18,420', change: '+6%', trend: 'up', icon: DollarSign, color: '#f39c12' },
  { title: 'Customers served', value: '192', change: '+2%', trend: 'up', icon: Users, color: '#3498db' },
];

/** Maps platform dashboard count fields to cards. */
const SUPER_ADMIN_COUNTERS = [
  { key: 'userCount', title: 'Users', icon: Users, color: '#3498db' },
  { key: 'shopkeeperCount', title: 'Shops', icon: Store, color: '#27ae60' },
  { key: 'customerCount', title: 'Customers', icon: UserCircle, color: '#1abc9c' },
  { key: 'branchCount', title: 'Branches', icon: GitBranch, color: '#9b59b6' },
  { key: 'productCount', title: 'Products', icon: Package, color: '#f39c12' },
  { key: 'purchasedProductCount', title: 'Purchased products', icon: ShoppingBag, color: '#e67e22' },
  { key: 'orderCount', title: 'Orders', icon: ShoppingCart, color: '#2980b9' },
];

const SuperAdminDashboard = () => {
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await apiClient.get(API_ENDPOINTS.PLATFORM_DASHBOARD_COUNT);
        const payload = data?.data !== undefined ? data.data : data;
        if (!cancelled) setCounts(payload && typeof payload === 'object' ? payload : {});
      } catch (e) {
        if (!cancelled) {
          setError(e.response?.data?.message || e.message || 'Failed to load dashboard counts');
          setCounts(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="dashboard dashboard--platform">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Platform overview from live counts.</p>
        </div>
      </div>

      {loading && (
        <div className="dashboard-platform-status">
          <div className="spinner" />
          <p>Loading…</p>
        </div>
      )}
      {error && !loading && <div className="dashboard-platform-error">{error}</div>}

      {!loading && !error && counts && (
        <div className="stats-grid stats-grid--platform">
          {SUPER_ADMIN_COUNTERS.map(({ key, title, icon: Icon, color }) => (
            <div key={key} className="stat-card">
              <div className="stat-icon" style={{ backgroundColor: `${color}20`, color }}>
                <Icon size={24} />
              </div>
              <div className="stat-info">
                <span className="stat-title">{title}</span>
                <span className="stat-value">{counts[key] ?? '—'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ShopAdminDashboard = () => {
  const statsData = useMemo(() => shopStats, []);

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Your shop&apos;s performance at a glance.</p>
        </div>
      </div>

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
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth();
  return isSuperAdmin(user) ? <SuperAdminDashboard /> : <ShopAdminDashboard />;
};

export default Dashboard;
