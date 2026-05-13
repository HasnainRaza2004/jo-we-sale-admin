import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Package, Lock, User, Shield, Store } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import apiClient from "../config/api";
import { API_ENDPOINTS, USER_TYPE_ID } from "../config/constants";
import "./Login.css";

const parseShopList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

const shopBusinessId = (shop) =>
  Number(shop.businessId ?? shop.shopkeeperId ?? shop.id) || 0;

const shopLabel = (shop) =>
  shop.businessName ||
  shop.name ||
  shop.shopkeeperName ||
  shop.owner ||
  shop.email ||
  `Shop #${shopBusinessId(shop)}`;

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [userTypeId, setUserTypeId] = useState(USER_TYPE_ID.SUPER_ADMIN);
  const [businessId, setBusinessId] = useState("");
  const [shops, setShops] = useState([]);
  const [shopsLoading, setShopsLoading] = useState(false);
  const [shopsError, setShopsError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const isShopkeeperLogin = Number(userTypeId) === USER_TYPE_ID.SHOP_ADMIN;

  useEffect(() => {
    if (!isShopkeeperLogin) {
      setBusinessId("");
      setShopsError("");
      return undefined;
    }

    let cancelled = false;
    const fetchShops = async () => {
      setShopsLoading(true);
      setShopsError("");
      try {
        const { data } = await apiClient.get(API_ENDPOINTS.SHOPKEEPERS);
        if (!cancelled) {
          setShops(parseShopList(data));
        }
      } catch (err) {
        if (!cancelled) {
          setShops([]);
          setShopsError(
            err.response?.data?.message ||
              err.message ||
              "Failed to load shops.",
          );
        }
      } finally {
        if (!cancelled) {
          setShopsLoading(false);
        }
      }
    };

    fetchShops();
    return () => {
      cancelled = true;
    };
  }, [isShopkeeperLogin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password) {
      setError("Please fill in all fields");
      return;
    }

    if (isShopkeeperLogin && !Number(businessId)) {
      setError("Please select a shop");
      return;
    }

    setLoading(true);

    try {
      const credentials = {
        id: 0,
        userName: (username || "").trim(),
        password: password || "",
        userTypeId: Number(userTypeId),
        businessId: isShopkeeperLogin ? Number(businessId) : 0,
        isActive: true,
        creationDate: new Date().toISOString(),
        createdBy: (username || "").trim(),
      };

      await login(credentials);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="login-branding">
          <div className="login-logo">
            <Package size={48} />
          </div>
          <h1>Jo-We-Sale</h1>
          <p>Admin Control Panel</p>
        </div>
        <div className="login-features">
          <div className="feature">
            <div className="feature-icon">📊</div>
            <div>
              <h3>Manage Everything</h3>
              <p>Control users, products, and orders from one place</p>
            </div>
          </div>
          <div className="feature">
            <div className="feature-icon">👥</div>
            <div>
              <h3>User Management</h3>
              <p>Monitor and manage all users and shopkeepers</p>
            </div>
          </div>
          <div className="feature">
            <div className="feature-icon">📈</div>
            <div>
              <h3>Analytics & Reports</h3>
              <p>Track sales, growth, and business metrics</p>
            </div>
          </div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <div className="login-header">
            <h2>Welcome Back</h2>
            <p>Sign in to your admin account</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            {error && <div className="error-message">{error}</div>}

            <div className="form-group">
              <label htmlFor="userTypeId">User Type</label>
              <div className="input-wrapper">
                <Shield size={18} className="input-icon" />
                <select
                  id="userTypeId"
                  value={userTypeId}
                  onChange={(e) => setUserTypeId(Number(e.target.value))}
                  disabled={loading}
                >
                  <option value={USER_TYPE_ID.SUPER_ADMIN}>Admin</option>
                  <option value={USER_TYPE_ID.SHOP_ADMIN}>Shopkeeper</option>
                </select>
              </div>
            </div>

            {isShopkeeperLogin && (
              <div className="form-group">
                <label htmlFor="businessId">Shop</label>
                <div className="input-wrapper">
                  <Store size={18} className="input-icon" />
                  <select
                    id="businessId"
                    value={businessId}
                    onChange={(e) => setBusinessId(e.target.value)}
                    disabled={loading || shopsLoading}
                  >
                    <option value="">
                      {shopsLoading ? "Loading shops..." : "Select your shop"}
                    </option>
                    {shops
                      .filter((shop) => shopBusinessId(shop) > 0)
                      .map((shop) => {
                        const id = shopBusinessId(shop);
                        return (
                          <option key={id} value={id}>
                            {shopLabel(shop)}
                          </option>
                        );
                      })}
                  </select>
                </div>
                {shopsError && <div className="field-error">{shopsError}</div>}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="username">Username</label>
              <div className="input-wrapper">
                <User size={18} className="input-icon" />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  disabled={loading}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <Lock size={18} className="input-icon" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="login-actions">
              <Link to="/forgot-password" className="forgot-password-link">
                Forgot Password?
              </Link>
            </div>

            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="btn-spinner"></span>
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <div className="login-footer">
            <p>Unauthorized access is prohibited.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
