import { API_ENDPOINTS, STORAGE_KEYS, USER_TYPE_ID } from '../config/constants';

/** Parsed `userDetail` object from localStorage, or `null` if missing/bad. */
export const getCurrentUser = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_DATA);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/** Logged-in user id as a number (0 if unknown). Falls back across common field names. */
export const getCurrentUserId = () => {
  const u = getCurrentUser();
  return Number(u?.userId ?? u?.id ?? u?.shopkeeperId) || 0;
};

export const isCurrentUserShopAdmin = () =>
  getCurrentUser()?.userTypeId === USER_TYPE_ID.SHOP_ADMIN;

export const isCurrentUserSuperAdmin = () =>
  getCurrentUser()?.userTypeId === USER_TYPE_ID.SUPER_ADMIN;

/** Branches list URL: all branches for super admin; scoped by user for shop admin. */
export const getShopBranchesListEndpoint = () =>
  isCurrentUserShopAdmin() && getCurrentUserId() > 0
    ? API_ENDPOINTS.SHOP_BRANCHES_BY_USER(getCurrentUserId())
    : API_ENDPOINTS.SHOP_BRANCHES;
