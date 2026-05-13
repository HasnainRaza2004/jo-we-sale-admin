import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  BarChart3,
  Settings,
  LogOut,
  Store,
  FolderTree,
  Menu,
  X,
  Bell,
  ChevronDown,
  GitBranch,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { isSuperAdmin, panelRoleLabel } from '../utils/roles';
import './Layout.css';

const superAdminNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/products', icon: Package, label: 'Products' },
  { to: '/orders', icon: ShoppingCart, label: 'Orders' },
  { to: '/shops', icon: Store, label: 'Shops' },
  { to: '/branches', icon: GitBranch, label: 'Branches' },
  { to: '/customers', icon: Users, label: 'Customers' },
  { to: '/categories', icon: FolderTree, label: 'Categories' },
  { to: '/settings', icon: Settings, label: 'Settings' },
];

const shopAdminNav = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/reports', icon: BarChart3, label: 'Reports' },
  { to: '/products', icon: Package, label: 'Products' },
  { to: '/orders', icon: ShoppingCart, label: 'Orders' },
  { to: '/branches', icon: GitBranch, label: 'Branches' },
  { to: '/customers', icon: Users, label: 'Customers' },
  { to: '/profile', icon: UserCircle, label: 'Profile' },
];

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const userMenuRef = React.useRef(null);

  const handleLogout = () => {
    setUserMenuOpen(false);
    logout();
    navigate('/login');
  };

  React.useEffect(() => {
    if (!userMenuOpen) return undefined;
    const close = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [userMenuOpen]);

  const navItems = isSuperAdmin(user) ? superAdminNav : shopAdminNav;

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          {sidebarOpen && (
            <div className="logo">
              <Package size={28} className="logo-icon" />
              <span className="logo-text">Jo-We-Sale</span>
            </div>
          )}
          <button className="toggle-btn desktop-only" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu size={20} />
          </button>
          <button className="toggle-btn mobile-only" onClick={() => setMobileMenuOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Icon size={20} />
              {sidebarOpen && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={20} />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Main Content */}
      <div className={`main-wrapper ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(true)}>
              <Menu size={24} />
            </button>
            <h1 className="page-title">
              {isSuperAdmin(user) ? 'Super Admin' : 'Shop Admin'}
            </h1>
          </div>

          <div className="header-right">
            <button className="notification-btn" type="button">
              <Bell size={20} />
              <span className="notification-badge">3</span>
            </button>

            <div className="user-menu-wrap" ref={userMenuRef}>
              <button
                type="button"
                className={`user-menu ${userMenuOpen ? 'user-menu--open' : ''}`}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                aria-controls="layout-user-menu"
                id="layout-user-menu-trigger"
                onClick={() => setUserMenuOpen((open) => !open)}
              >
                <div className="user-avatar">
                  {user?.userName?.charAt(0).toUpperCase() || 'A'}
                </div>
                <div className="user-info">
                  <span className="user-name">{user?.userName || 'Admin'}</span>
                  <span className="user-role">{panelRoleLabel(user)}</span>
                </div>
                <ChevronDown className="user-menu-chevron" size={16} aria-hidden />
              </button>
              {userMenuOpen && (
                <div
                  id="layout-user-menu"
                  className="user-menu-dropdown"
                  role="menu"
                  aria-labelledby="layout-user-menu-trigger"
                >
                  {!isSuperAdmin(user) && (
                    <NavLink
                      role="menuitem"
                      to="/profile"
                      className="user-menu-item"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <UserCircle size={18} />
                      Profile
                    </NavLink>
                  )}
                  {isSuperAdmin(user) && (
                    <NavLink
                      role="menuitem"
                      to="/settings"
                      className="user-menu-item"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings size={18} />
                      Settings
                    </NavLink>
                  )}
                  <button type="button" role="menuitem" className="user-menu-item user-menu-item--danger" onClick={handleLogout}>
                    <LogOut size={18} />
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
