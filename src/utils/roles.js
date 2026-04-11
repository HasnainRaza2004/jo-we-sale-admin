import { USER_TYPE_ID } from '../config/constants';

export const isSuperAdmin = (user) =>
  user?.userTypeId === USER_TYPE_ID.SUPER_ADMIN;

export const isShopAdmin = (user) =>
  user?.userTypeId === USER_TYPE_ID.SHOP_ADMIN;

export const canAccessPanel = (user) =>
  isSuperAdmin(user) || isShopAdmin(user);

export const panelRoleLabel = (user) => {
  if (isSuperAdmin(user)) return 'Super Admin';
  if (isShopAdmin(user)) return 'Shop Admin';
  return 'User';
};
