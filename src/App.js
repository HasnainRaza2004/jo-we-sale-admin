import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { isSuperAdmin } from './utils/roles';
import Layout from './components/Layout';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Products from './pages/Products';
import Orders from './pages/Orders';
import Categories from './pages/Categories';
import Shopkeepers from './pages/Shopkeepers';
import Settings from './pages/Settings';
import Branches from './pages/Branches';
import Profile from './pages/Profile';
import Reports from './pages/Reports';
import './App.css';

const loadingScreen = (
  <div className="loading-screen">
    <div className="spinner"></div>
    <p>Loading...</p>
  </div>
);

// Protected Route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return loadingScreen;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const SuperAdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return loadingScreen;
  }

  if (!isSuperAdmin(user)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="reports" element={<Reports />} />
        <Route path="products" element={<Products />} />
        <Route path="orders" element={<Orders />} />
        <Route path="branches" element={<Branches />} />
        <Route path="profile" element={<Profile />} />
        <Route
          path="shops"
          element={
            <SuperAdminRoute>
              <Shopkeepers />
            </SuperAdminRoute>
          }
        />
        <Route path="shopkeepers" element={<Navigate to="/shops" replace />} />
        <Route path="customers" element={<Users />} />
        <Route path="users" element={<Navigate to="/customers" replace />} />
        <Route
          path="categories"
          element={
            <SuperAdminRoute>
              <Categories />
            </SuperAdminRoute>
          }
        />
        <Route
          path="settings"
          element={
            <SuperAdminRoute>
              <Settings />
            </SuperAdminRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
