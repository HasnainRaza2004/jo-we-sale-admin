// API Configuration - matches the mobile app
export const API_BASE_URL = 'https://api-erms.xqura.com/api';

/** Panel login types — align with API `userDetail.userTypeId`. */
export const USER_TYPE_ID = {
  SUPER_ADMIN: 1,
  SHOP_ADMIN: 2,
};

// API Endpoints
export const API_ENDPOINTS = {
  // Auth (JV panel endpoints)
  LOGIN: '/Account/loginJV',
  RESET_PASSWORD: '/Account/ResetPasswordJV',
  CHANGE_PASSWORD: '/Account/ChangePasswordJV',
  USERS_SIGN_UP: '/Account/UsersJVSignUp',
  LOGOUT: '/Account/logout',

  // Users
  USERS: '/admin/users',
  USER_DETAILS: (id) => `/admin/users/${id}`,
  UPDATE_USER: (id) => `/admin/users/${id}`,
  DELETE_USER: (id) => `/admin/users/${id}`,
  TOGGLE_USER_STATUS: (id) => `/admin/users/${id}/toggle-status`,

  PRODUCTS: '/SW/GetAllProducts',
  GET_PRODUCTS: '/SWA/GetProducts',
  SAVE_PRODUCT: '/SW/SaveProduct',
  DELETE_PRODUCT: (id) => `/SW/DeleteProduct/${id}`,

  CATEGORIES: '/categories',
  CATEGORY_DETAILS: (id) => `/categories/${id}`,
  CREATE_CATEGORY: '/categories',
  UPDATE_CATEGORY: (id) => `/categories/${id}`,
  DELETE_CATEGORY: (id) => `/categories/${id}`,

  PRODUCT_CATEGORIES: '/SWA/GetProductCategories',
  SAVE_PRODUCT_CATEGORY: '/SWA/SaveProductCategory',

  // Orders — all orders for admin (Swagger: GET /api/SWA/GetOrders)
  ORDERS: '/SWA/GetOrders',
  ORDER_DETAILS: (id) => `/admin/orders/${id}`,
  UPDATE_ORDER_STATUS: (id) => `/admin/orders/${id}/status`,
  ORDERS_BY_USER: (userId) => `/SWA/GetOrdersByUserId?UserId=${encodeURIComponent(userId)}`,
  SAVE_ORDER_LIST: '/SWA/SaveOrderList',

  PLATFORM_DASHBOARD_COUNT: '/SWADashboard/GetDashboardCount',

  // Dashboard Stats
  DASHBOARD_STATS: '/admin/dashboard/stats',
  DASHBOARD_CHARTS: '/admin/dashboard/charts',
  RECENT_ORDERS: '/admin/dashboard/recent-orders',
  TOP_PRODUCTS: '/admin/dashboard/top-products',

  SHOPKEEPERS: '/SWA/GetShopkeepers',
  SAVE_SHOPKEEPER: '/SWA/SaveShopkeeper',
  SHOP_BRANCHES: '/SWA/GetAllShopBranches',
  SHOP_BRANCHES_BY_USER: (userId) => `/SWA/GetShopBranchesByUserId?UserId=${encodeURIComponent(userId)}`,
  SHOP_BRANCHES_BY_SHOPKEEPER: (shopkeeperId) =>
    `/SWA/GetShopBranchesByShopkeeperId?shopkeeperId=${encodeURIComponent(shopkeeperId)}`,
  SAVE_SHOP_BRANCH: '/SWA/SaveShopBranch',

  GET_CUSTOMERS: '/SWA/GetCustomers',
  GET_CUSTOMERS_BY_USER: (userId) =>
    `/SWA/GetCustomersByUserId?UserId=${encodeURIComponent(userId)}`,
  GET_CUSTOMERS_BY_SHOPKEEPER: (shopkeeperId) =>
    `/SWA/GetCustomersByShopkeeperId?shopkeeperId=${encodeURIComponent(shopkeeperId)}`,
  SAVE_CUSTOMER: '/SWA/SaveCustomer',

  // Settings
  SETTINGS: '/admin/settings',
  UPDATE_SETTINGS: '/admin/settings',
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'admin_auth_token',
  USER_DATA: 'admin_user_data',
};
