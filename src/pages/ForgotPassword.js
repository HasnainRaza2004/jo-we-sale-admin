import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Package, User } from "lucide-react";
import apiClient from "../config/api";
import { API_ENDPOINTS } from "../config/constants";
import "./ForgotPassword.css";

const ForgotPassword = () => {
  const [userName, setUserName] = useState("");
  const [tempPassword, setTempPassword] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setTempPassword("");
    setSuccessMessage("");

    const trimmedUserName = userName.trim();

    if (!trimmedUserName) {
      setError("Please enter your username");
      return;
    }

    setLoading(true);

    try {
      const { data } = await apiClient.post(API_ENDPOINTS.RESET_PASSWORD, {
        userName: trimmedUserName,
      });

      setSuccessMessage(data?.message || "Password reset successfully.");
      setTempPassword(data?.tempPassword || "");
      setSent(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Password reset failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-left">
        <div className="forgot-password-branding">
          <div className="forgot-password-logo">
            <Package size={48} />
          </div>
          <h1>Jo-We-Sale</h1>
          <p>Account Recovery</p>
        </div>
        <div className="forgot-password-help">
          <h3>Forgot your password?</h3>
          <p>
            Enter your username and we will generate a temporary password for
            your account.
          </p>
        </div>
      </div>

      <div className="forgot-password-right">
        <div className="forgot-password-card">
          <div className="forgot-password-header">
            <h2>Reset Password</h2>
            <p>We will generate a temporary password for your account.</p>
          </div>

          {sent ? (
            <div className="forgot-password-success">
              <h4>{successMessage}</h4>
              <p>
                Use this temporary password to sign in as{" "}
                <strong>{userName}</strong>.
              </p>
              {tempPassword && (
                <div className="temporary-password">
                  <span>Temporary Password</span>
                  <strong>{tempPassword}</strong>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="forgot-password-form">
              {error && <div className="error-message">{error}</div>}
              <div className="form-group">
                <label htmlFor="resetUserName">Username</label>
                <div className="input-wrapper">
                  <User size={18} className="input-icon" />
                  <input
                    id="resetUserName"
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter your username"
                    disabled={loading}
                    autoComplete="username"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="forgot-password-btn"
                disabled={loading}
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
            </form>
          )}

          <div className="forgot-password-footer">
            <Link to="/login" className="back-to-login-link">
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
