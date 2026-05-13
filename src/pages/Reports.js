import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Store,
  GitBranch,
  Users,
  Package,
  ShoppingCart,
  DollarSign,
  Wallet,
  AlertTriangle,
  Clock3,
  Loader,
} from 'lucide-react';
import apiClient from '../config/api';
import { API_ENDPOINTS } from '../config/constants';
import { useAuth } from '../hooks/useAuth';
import { isSuperAdmin } from '../utils/roles';
import { getCurrentUserId, getShopBranchesListEndpoint, isCurrentUserShopAdmin } from '../utils/currentUser';
import './Reports.css';

const unwrapList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

const toNum = (value) => Number(value ?? 0) || 0;
const asMoney = (value) =>
  new Intl.NumberFormat('en-ZA', { style: 'currency', currency: 'ZAR', maximumFractionDigits: 2 }).format(
    toNum(value),
  );
const asInt = (value) => new Intl.NumberFormat('en-US').format(Math.round(toNum(value)));

const normalizeShop = (s) => ({
  id: toNum(s.shopkeeperId ?? s.id ?? s.userId),
  name: s.businessName || s.name || 'Unnamed shop',
  isActive: s.status !== false && s.status !== 'false',
  businessType: s.businessTypeName || s.businessType || `Type ${s.businessTypeId ?? '-'}`,
});

const normalizeOrder = (o) => {
  const rawDate = o.date ?? o.orderDate ?? o.createdOn ?? o.createdAt ?? '';
  return {
    id: o.id ?? o.orderId ?? o.orderNumber ?? '—',
    shopkeeperId: toNum(o.shopkeeperId ?? o.shopId ?? o.userId),
    customerId: toNum(o.customerId ?? o.custId ?? o.userId),
    customerName: o.customer ?? o.customerName ?? o.custName ?? 'Unknown',
    total: toNum(o.total ?? o.totalAmount ?? o.grandTotal ?? o.netAmount),
    items: toNum(o.items ?? o.itemsCount ?? o.totalItems ?? o.quantity),
    status: String(o.status ?? o.orderStatus ?? o.statusName ?? 'pending').toLowerCase(),
    paymentStatus: String(o.payment ?? o.paymentStatus ?? (o.isPaid ? 'paid' : 'unpaid')).toLowerCase(),
    date: rawDate ? new Date(rawDate) : null,
  };
};

const normalizeProduct = (p) => {
  const soldQty = toNum(
    p.soldQty ?? p.soldQuantity ?? p.quantitySold ?? p.qtySold ?? p.totalSold ?? p.purchaseQty,
  );
  const revenue = toNum(p.revenue ?? p.salesAmount ?? p.totalRevenue) || soldQty * toNum(p.price);
  return {
    id: p.productId ?? p.id,
    name: p.name ?? p.productName ?? p.productCode ?? 'Unnamed product',
    stock: toNum(p.stock ?? p.quantity ?? p.availableQty),
    soldQty,
    revenue,
    unitPrice: toNum(p.price),
  };
};

const statusAges = (orders, targetStatus) => {
  const now = Date.now();
  const rows = orders.filter((o) => o.status === targetStatus && o.date);
  if (!rows.length) return { count: 0, avgAgeDays: 0, oldestDays: 0 };
  const ages = rows.map((o) => Math.floor((now - o.date.getTime()) / (1000 * 60 * 60 * 24)));
  return {
    count: rows.length,
    avgAgeDays: ages.reduce((a, b) => a + b, 0) / rows.length,
    oldestDays: Math.max(...ages),
  };
};

const Reports = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [period, setPeriod] = useState('month');
  const [shops, setShops] = useState([]);
  const [branches, setBranches] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);

  const superAdmin = isSuperAdmin(user);

  const fetchReportsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const orderUrl =
        isCurrentUserShopAdmin() && getCurrentUserId() > 0
          ? API_ENDPOINTS.ORDERS_BY_USER(getCurrentUserId())
          : API_ENDPOINTS.ORDERS;

      const [shopsRes, branchesRes, customersRes, ordersRes, productsRes] = await Promise.all([
        apiClient.get(API_ENDPOINTS.SHOPKEEPERS),
        apiClient.get(getShopBranchesListEndpoint()),
        apiClient.get(API_ENDPOINTS.GET_CUSTOMERS),
        apiClient.get(orderUrl),
        apiClient.get(API_ENDPOINTS.GET_PRODUCTS),
      ]);

      setShops(unwrapList(shopsRes.data).map(normalizeShop));
      setBranches(unwrapList(branchesRes.data));
      setCustomers(unwrapList(customersRes.data));
      setOrders(unwrapList(ordersRes.data).map(normalizeOrder));
      setProducts(unwrapList(productsRes.data).map(normalizeProduct));
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to load reports');
      setShops([]);
      setBranches([]);
      setCustomers([]);
      setOrders([]);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReportsData();
  }, [fetchReportsData]);

  const periodDays = period === 'day' ? 1 : period === 'week' ? 7 : 30;
  const periodOrders = useMemo(() => {
    const now = Date.now();
    return orders.filter((o) => o.date && now - o.date.getTime() <= periodDays * 24 * 60 * 60 * 1000);
  }, [orders, periodDays]);

  const salesSummary = useMemo(() => {
    const revenue = periodOrders.reduce((sum, o) => sum + o.total, 0);
    const orderCount = periodOrders.length;
    const avgOrderValue = orderCount ? revenue / orderCount : 0;
    return { revenue, orderCount, avgOrderValue };
  }, [periodOrders]);

  const superExecutive = useMemo(
    () => ({
      shops: shops.length,
      branches: branches.length,
      customers: customers.length,
      products: products.length,
      orders: orders.length,
    }),
    [shops, branches, customers, products, orders],
  );

  const shopDirectory = useMemo(() => {
    const active = shops.filter((s) => s.isActive).length;
    const inactive = shops.length - active;
    const typeMap = shops.reduce((acc, s) => {
      const key = s.businessType || 'Unknown';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const types = Object.entries(typeMap)
      .map(([businessType, count]) => ({ businessType, count }))
      .sort((a, b) => b.count - a.count);
    return { active, inactive, types };
  }, [shops]);

  const orderFunnel = useMemo(() => {
    const statusCounts = orders.reduce((acc, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});
    const paymentCounts = orders.reduce((acc, o) => {
      const payment = o.paymentStatus.includes('paid') ? 'paid' : 'unpaid';
      acc[payment] = (acc[payment] || 0) + 1;
      return acc;
    }, {});
    const cancelled = (statusCounts.cancelled || 0) + (statusCounts.canceled || 0);
    const cancellationRate = orders.length ? (cancelled / orders.length) * 100 : 0;
    return { statusCounts, paymentCounts, cancellationRate };
  }, [orders]);

  const crossShopPerformance = useMemo(() => {
    const shopMap = new Map(shops.map((s) => [s.id, s.name]));
    const perfMap = new Map();
    orders.forEach((o) => {
      const key = o.shopkeeperId || -1;
      const existing = perfMap.get(key) || {
        shopId: key,
        name: shopMap.get(key) || 'Unassigned shop',
        orders: 0,
        revenue: 0,
      };
      existing.orders += 1;
      existing.revenue += o.total;
      perfMap.set(key, existing);
    });
    return [...perfMap.values()].sort((a, b) => b.revenue - a.revenue);
  }, [orders, shops]);

  const fulfillment = useMemo(
    () => ({
      pending: statusAges(orders, 'pending'),
      processing: statusAges(orders, 'processing'),
      shipped: statusAges(orders, 'shipped'),
    }),
    [orders],
  );

  const paymentCollection = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus.includes('paid'));
    const unpaidOrders = orders.filter((o) => !o.paymentStatus.includes('paid'));
    return {
      paidTotal: paidOrders.reduce((sum, o) => sum + o.total, 0),
      unpaidTotal: unpaidOrders.reduce((sum, o) => sum + o.total, 0),
      paidCount: paidOrders.length,
      unpaidCount: unpaidOrders.length,
    };
  }, [orders]);

  const productPerformance = useMemo(() => {
    const withSales = products.filter((p) => p.soldQty > 0 || p.revenue > 0);
    const best = [...withSales].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
    const worst = [...withSales].sort((a, b) => a.revenue - b.revenue).slice(0, 5);
    return { best, worst };
  }, [products]);

  const stockRisk = useMemo(() => {
    const outOfStock = products.filter((p) => p.stock <= 0);
    const lowStock = products.filter((p) => p.stock > 0 && p.stock < 10);
    return { outOfStock, lowStock };
  }, [products]);

  const customerLedger = useMemo(() => {
    const rows = new Map();
    orders.forEach((o) => {
      const key = o.customerId || o.customerName;
      const existing = rows.get(key) || {
        customer: o.customerName || 'Unknown',
        orders: 0,
        spend: 0,
      };
      existing.orders += 1;
      existing.spend += o.total;
      rows.set(key, existing);
    });
    return [...rows.values()].sort((a, b) => b.spend - a.spend).slice(0, 10);
  }, [orders]);

  if (loading) {
    return (
      <div className="reports-loading">
        <Loader size={18} className="spin" />
        <span>Loading reports...</span>
      </div>
    );
  }

  if (error) {
    return <div className="reports-error">{error}</div>;
  }

  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <h1>Reports</h1>
          <p>{superAdmin ? 'Platform-level reporting for super admin' : 'Shop performance reporting'}</p>
        </div>
        {!superAdmin && (
          <select value={period} onChange={(e) => setPeriod(e.target.value)} className="reports-period-select">
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
          </select>
        )}
      </div>

      {superAdmin ? (
        <>
          <section className="reports-section">
            <h2>Executive Snapshot</h2>
            <div className="reports-grid reports-grid--5">
              <div className="report-stat"><Store size={18} /><span>Shops</span><strong>{asInt(superExecutive.shops)}</strong></div>
              <div className="report-stat"><GitBranch size={18} /><span>Branches</span><strong>{asInt(superExecutive.branches)}</strong></div>
              <div className="report-stat"><Users size={18} /><span>Customers</span><strong>{asInt(superExecutive.customers)}</strong></div>
              <div className="report-stat"><Package size={18} /><span>Products</span><strong>{asInt(superExecutive.products)}</strong></div>
              <div className="report-stat"><ShoppingCart size={18} /><span>Orders</span><strong>{asInt(superExecutive.orders)}</strong></div>
            </div>
          </section>

          <section className="reports-section">
            <h2>Shop Directory</h2>
            <div className="reports-grid reports-grid--2">
              <div className="report-card">
                <h3>Active vs Inactive</h3>
                <p>Active shops: <strong>{asInt(shopDirectory.active)}</strong></p>
                <p>Inactive shops: <strong>{asInt(shopDirectory.inactive)}</strong></p>
              </div>
              <div className="report-card">
                <h3>Business Type Breakdown</h3>
                <div className="simple-table">
                  {shopDirectory.types.map((row) => (
                    <div className="simple-row" key={row.businessType}>
                      <span>{row.businessType}</span>
                      <strong>{asInt(row.count)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="reports-section">
            <h2>Order Funnel</h2>
            <div className="reports-grid reports-grid--2">
              <div className="report-card">
                <h3>Order Status Breakdown</h3>
                <div className="simple-table">
                  {Object.entries(orderFunnel.statusCounts).map(([status, count]) => (
                    <div className="simple-row" key={status}>
                      <span>{status}</span>
                      <strong>{asInt(count)}</strong>
                    </div>
                  ))}
                </div>
                <p className="muted">Cancellation rate: <strong>{orderFunnel.cancellationRate.toFixed(1)}%</strong></p>
              </div>
              <div className="report-card">
                <h3>Payment Status Breakdown</h3>
                <div className="simple-table">
                  <div className="simple-row">
                    <span>Paid</span>
                    <strong>{asInt(orderFunnel.paymentCounts.paid || 0)}</strong>
                  </div>
                  <div className="simple-row">
                    <span>Unpaid</span>
                    <strong>{asInt(orderFunnel.paymentCounts.unpaid || 0)}</strong>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="reports-section">
            <h2>Cross-Shop Performance</h2>
            <div className="report-card">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Shop</th>
                    <th>Orders</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {crossShopPerformance.map((row) => (
                    <tr key={`${row.shopId}-${row.name}`}>
                      <td>{row.name}</td>
                      <td>{asInt(row.orders)}</td>
                      <td>{asMoney(row.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="reports-section">
            <h2>Sales Summary ({period})</h2>
            <div className="reports-grid reports-grid--3">
              <div className="report-stat"><DollarSign size={18} /><span>Revenue</span><strong>{asMoney(salesSummary.revenue)}</strong></div>
              <div className="report-stat"><ShoppingCart size={18} /><span>Orders</span><strong>{asInt(salesSummary.orderCount)}</strong></div>
              <div className="report-stat"><BarChart3 size={18} /><span>Avg order value</span><strong>{asMoney(salesSummary.avgOrderValue)}</strong></div>
            </div>
          </section>

          <section className="reports-section">
            <h2>Order Status & Fulfillment</h2>
            <div className="reports-grid reports-grid--3">
              {['pending', 'processing', 'shipped'].map((status) => (
                <div className="report-card" key={status}>
                  <h3>{status}</h3>
                  <p><Clock3 size={14} /> Orders: <strong>{asInt(fulfillment[status].count)}</strong></p>
                  <p>Avg age: <strong>{fulfillment[status].avgAgeDays.toFixed(1)} days</strong></p>
                  <p>Oldest: <strong>{asInt(fulfillment[status].oldestDays)} days</strong></p>
                </div>
              ))}
            </div>
          </section>

          <section className="reports-section">
            <h2>Payment Collection</h2>
            <div className="reports-grid reports-grid--2">
              <div className="report-stat"><Wallet size={18} /><span>Paid total ({paymentCollection.paidCount})</span><strong>{asMoney(paymentCollection.paidTotal)}</strong></div>
              <div className="report-stat"><AlertTriangle size={18} /><span>Unpaid total ({paymentCollection.unpaidCount})</span><strong>{asMoney(paymentCollection.unpaidTotal)}</strong></div>
            </div>
          </section>

          <section className="reports-section">
            <h2>Product Performance</h2>
            <div className="reports-grid reports-grid--2">
              <div className="report-card">
                <h3>Best Sellers</h3>
                <table className="report-table">
                  <thead><tr><th>Product</th><th>Qty</th><th>Revenue</th></tr></thead>
                  <tbody>
                    {productPerformance.best.map((p) => (
                      <tr key={p.id ?? p.name}>
                        <td>{p.name}</td>
                        <td>{asInt(p.soldQty)}</td>
                        <td>{asMoney(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="report-card">
                <h3>Worst Sellers</h3>
                <table className="report-table">
                  <thead><tr><th>Product</th><th>Qty</th><th>Revenue</th></tr></thead>
                  <tbody>
                    {productPerformance.worst.map((p) => (
                      <tr key={p.id ?? p.name}>
                        <td>{p.name}</td>
                        <td>{asInt(p.soldQty)}</td>
                        <td>{asMoney(p.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section className="reports-section">
            <h2>Inventory & Stock Risk</h2>
            <div className="reports-grid reports-grid--2">
              <div className="report-card">
                <h3>Out of Stock</h3>
                <ul className="report-list">
                  {stockRisk.outOfStock.slice(0, 10).map((p) => (
                    <li key={p.id ?? p.name}>{p.name}</li>
                  ))}
                </ul>
              </div>
              <div className="report-card">
                <h3>Low Stock (&lt; 10)</h3>
                <ul className="report-list">
                  {stockRisk.lowStock.slice(0, 10).map((p) => (
                    <li key={p.id ?? p.name}>
                      {p.name} <strong>({asInt(p.stock)})</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="reports-section">
            <h2>Customer Ledger</h2>
            <div className="report-card">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Orders</th>
                    <th>Total Spend</th>
                  </tr>
                </thead>
                <tbody>
                  {customerLedger.map((row) => (
                    <tr key={row.customer}>
                      <td>{row.customer}</td>
                      <td>{asInt(row.orders)}</td>
                      <td>{asMoney(row.spend)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default Reports;
