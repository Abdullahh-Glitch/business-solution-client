import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

import {
  LayoutDashboard,
  Users,
  Package,
  Scissors,
  ShoppingCart,
  ReceiptText,
  Landmark,
  ChartNoAxesCombined,
  Settings,
  X,
  ChevronDown,
  LogOut,
} from 'lucide-react';

import useLogout from '../../features/auth/hooks/useLogout';

const navigation = [
  {
    title: 'WORKSPACE',
    items: [
      { label: 'Dashboard', path: '/', icon: LayoutDashboard },
      { label: 'Accounts', path: '/accounts', icon: Users },
      { label: 'Products', path: '/products', icon: Package },
      { label: 'Services', path: '/services', icon: Scissors },
    ],
  },
  {
    title: 'TRANSACTIONS',
    items: [
      { label: 'Purchases', path: '/purchase-invoices', icon: ShoppingCart },
      { label: 'Sales', path: '/sales', icon: ReceiptText },
      { label: 'Banking', path: '/banking', icon: Landmark },
    ],
  },
  {
    title: 'MANAGEMENT',
    items: [
      { label: 'Reports', path: '/reports', icon: ChartNoAxesCombined },
    ],
  },
];

const NavigationContent = ({
  collapsed,
  onNavigate,
  settingsOpen,
  onToggleSettings,
  onLogout,
  isLoggingOut,
  logoutError,
}) => (
  <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
    {navigation.map((group) => (
      <div key={group.title}>
        {!collapsed && (
          <p className="mb-2 px-3 text-[10px] font-semibold tracking-wider text-muted">
            {group.title}
          </p>
        )}

        <div className="space-y-1">
          {group.items.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              title={collapsed ? label : undefined}
              onClick={onNavigate}
              className={({ isActive }) => `
                flex items-center gap-3 rounded-lg px-3 py-2.5
                text-sm font-medium transition-colors
                ${
                  isActive
                    ? 'bg-accent-soft text-accent'
                    : 'text-secondary hover:bg-surface-secondary hover:text-primary'
                }
                ${collapsed ? 'justify-center' : ''}
              `}
            >
              <Icon size={18} className="shrink-0" />

              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </div>

        {group.title === 'MANAGEMENT' && (
          <div className="mt-1 space-y-1">
            <button
              type="button"
              onClick={onToggleSettings}
              title={collapsed ? 'Settings' : undefined}
              aria-expanded={settingsOpen}
              className={`
                flex w-full items-center gap-3 rounded-lg px-3 py-2.5
                text-sm font-medium transition-colors
                text-secondary hover:bg-surface-secondary hover:text-primary
                ${collapsed ? 'justify-center' : ''}
              `}
            >
              <Settings size={18} className="shrink-0" />

              {!collapsed && (
                <>
                  <span className="flex-1 text-left">Settings</span>
                  <ChevronDown
                    size={16}
                    className={`transition-transform ${
                      settingsOpen ? 'rotate-180' : ''
                    }`}
                  />
                </>
              )}
            </button>

            {settingsOpen && (
              <div className={collapsed ? '' : 'ml-4 border-l border-border pl-3'}>
                <button
                  type="button"
                  onClick={onLogout}
                  disabled={isLoggingOut}
                  title={collapsed ? 'Logout' : undefined}
                  className={`
                    flex w-full items-center gap-3 rounded-lg px-3 py-2.5
                    text-sm font-medium text-danger
                    hover:bg-danger/10 transition-colors
                    disabled:cursor-not-allowed disabled:opacity-50
                    ${collapsed ? 'justify-center' : ''}
                  `}
                >
                  <LogOut size={18} className="shrink-0" />

                  {!collapsed && (
                    <span>
                      {isLoggingOut ? 'Signing out...' : 'Logout'}
                    </span>
                  )}
                </button>

                {logoutError && !collapsed && (
                  <p className="px-3 py-2 text-xs text-danger">
                    {logoutError}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    ))}
  </nav>
);

const Sidebar = ({
  collapsed = false,
  mobileOpen = false,
  onMobileClose,
}) => {
  const navigate = useNavigate();
  const logout = useLogout();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const handleLogout = () => {
    setLogoutError('');

    logout.mutate(undefined, {
      onSuccess: () => {
        onMobileClose?.();
        navigate('/login', { replace: true });
      },

      onError: () => {
        setLogoutError('Unable to log out. Please try again.');
      },
    });
  };

  const navigationProps = {
    settingsOpen,
    onToggleSettings: () => setSettingsOpen((previous) => !previous),
    onLogout: handleLogout,
    isLoggingOut: logout.isPending,
    logoutError,
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`
          hidden lg:flex h-screen shrink-0 flex-col
          border-r border-border bg-surface
          transition-all duration-200
          ${collapsed ? 'w-[76px]' : 'w-[250px]'}
        `}
      >
        <div className="flex h-16 items-center gap-3 border-b border-border px-5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-white">
            <Scissors size={17} />
          </div>

          {!collapsed && (
            <span className="truncate text-base font-semibold text-primary">
              Business Suite
            </span>
          )}
        </div>

        <NavigationContent
          collapsed={collapsed}
          {...navigationProps}
        />

        <div className="border-t border-border p-3">
          {!collapsed && (
            <p className="text-center text-[11px] text-muted">
              Business Management System
            </p>
          )}
        </div>
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={onMobileClose}
            className="absolute inset-0 bg-black/40"
          />

          <aside className="relative flex h-full w-[280px] max-w-[85vw] flex-col border-r border-border bg-surface shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-border px-5">
              <div className="flex items-center gap-3">
                <div className="flex size-8 items-center justify-center rounded-lg bg-accent text-white">
                  <Scissors size={17} />
                </div>

                <span className="text-base font-semibold text-primary">
                  Business Suite
                </span>
              </div>

              <button
                type="button"
                onClick={onMobileClose}
                aria-label="Close navigation"
                className="rounded-lg p-2 text-secondary hover:bg-surface-secondary"
              >
                <X size={18} />
              </button>
            </div>

            <NavigationContent
              collapsed={false}
              onNavigate={onMobileClose}
              {...navigationProps}
            />
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;