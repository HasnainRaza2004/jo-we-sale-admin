import { useState, useEffect, createContext, useContext } from "react";
import { STORAGE_KEYS } from "../config/constants";
import { canAccessPanel } from "../utils/roles";
import apiClient from "../config/api";
import { API_ENDPOINTS } from "../config/constants";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = () => {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA);

    if (token && userData) {
      setUser(JSON.parse(userData));
      setIsAuthenticated(true);
    }
    setLoading(false);
  };

  const login = async (credentials) => {
    try {
      const response = await apiClient.post(API_ENDPOINTS.LOGIN, credentials);
      const { token, userDetail } = response.data;

      if (token) {
        localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
      }

      if (userDetail) {
        if (!canAccessPanel(userDetail)) {
          throw new Error(
            "Access denied. Super Admin or Shop Admin credentials required.",
          );
        }
        localStorage.setItem(
          STORAGE_KEYS.USER_DATA,
          JSON.stringify(userDetail),
        );
        setUser(userDetail);
      }

      setIsAuthenticated(true);
      return { success: true };
    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_DATA);
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, loading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    // Return default values if not in AuthProvider (for initial load)
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    const userData = localStorage.getItem(STORAGE_KEYS.USER_DATA);

    return {
      user: userData ? JSON.parse(userData) : null,
      isAuthenticated: !!token,
      loading: false,
      login: async () => {},
      logout: () => {},
    };
  }
  return context;
};
