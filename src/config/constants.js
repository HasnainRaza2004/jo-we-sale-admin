// API Configuration - matches the mobile app
export const API_BASE_URL = 'https://api-erms.xqura.com/api';

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/Account/login',
  LOGOUT: '/Account/logout',

  // Users
  USERS: '/admin/users',
  USER_DETAILS: (id) => `/admin/users/${id}`,
  UPDATE_USER: (id) => `/admin/users/${id}`,
  DELETE_USER: (id) => `/admin/users/${id}`,
  TOGGLE_USER_STATUS: (id) => `/admin/users/${id}/toggle-status`,

  // Products
  PRODUCTS: '/products',
  PRODUCT_DETAILS: (id) => `/products/${id}`,
  CREATE_PRODUCT: '/products',
  UPDATE_PRODUCT: (id) => `/products/${id}`,
  DELETE_PRODUCT: (id) => `/products/${id}`,

  // Categories
  CATEGORIES: '/categories',
  CATEGORY_DETAILS: (id) => `/categories/${id}`,
  CREATE_CATEGORY: '/categories',
  UPDATE_CATEGORY: (id) => `/categories/${id}`,
  DELETE_CATEGORY: (id) => `/categories/${id}`,

  // Orders
  ORDERS: '/admin/orders',
  ORDER_DETAILS: (id) => `/admin/orders/${id}`,
  UPDATE_ORDER_STATUS: (id) => `/admin/orders/${id}/status`,

  // Dashboard Stats
  DASHBOARD_STATS: '/admin/dashboard/stats',
  DASHBOARD_CHARTS: '/admin/dashboard/charts',
  RECENT_ORDERS: '/admin/dashboard/recent-orders',
  TOP_PRODUCTS: '/admin/dashboard/top-products',

  // Shopkeepers
  SHOPKEEPERS: '/admin/shopkeepers',
  SHOPKEEPER_DETAILS: (id) => `/admin/shopkeepers/${id}`,
  APPROVE_SHOPKEEPER: (id) => `/admin/shopkeepers/${id}/approve`,
  REJECT_SHOPKEEPER: (id) => `/admin/shopkeepers/${id}/reject`,

  // Settings
  SETTINGS: '/admin/settings',
  UPDATE_SETTINGS: '/admin/settings',
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'admin_auth_token',
  USER_DATA: 'admin_user_data',
};
