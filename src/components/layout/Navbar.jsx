
import { useDispatch, useSelector } from 'react-redux';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Search,
  UserCircle,
} from 'lucide-react';

import { toggleTheme } from '../../features/ui/uiSlice';

const Navbar = ({ onMobileMenuClick, onSidebarToggle }) => {
  const dispatch = useDispatch();

  const theme = useSelector((state) => state.ui.theme);
  const sidebarOpen = useSelector((state) => state.ui.sidebarOpen);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-surface px-4 sm:px-6">

      <div className="flex items-center gap-3">
        {/* Mobile menu */}
        <button
          type="button"
          onClick={onMobileMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-secondary hover:bg-surface-secondary lg:hidden"
        >
          <Menu size={20} />
        </button>

        {/* Desktop sidebar toggle */}
        <button
          type="button"
          onClick={onSidebarToggle}
          aria-label="Toggle sidebar"
          className="hidden rounded-lg p-2 text-secondary hover:bg-surface-secondary lg:block"
        >
          {sidebarOpen ? (
            <PanelLeftClose size={19} />
          ) : (
            <PanelLeftOpen size={19} />
          )}
        </button>

        <div className="relative hidden sm:block">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />

          <input
            type="search"
            placeholder="Search..."
            className="h-9 w-48 rounded-lg border border-border bg-background pl-9 pr-3 text-sm text-primary outline-none placeholder:text-muted focus:border-accent md:w-64"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleTheme())}
          aria-label="Toggle theme"
          className="rounded-lg p-2 text-secondary transition-colors hover:bg-surface-secondary hover:text-primary"
        >
          {theme === 'light' ? (
            <Moon size={19} />
          ) : (
            <Sun size={19} />
          )}
        </button>

        <div className="flex items-center gap-2 border-l border-border pl-3">
          <UserCircle size={27} className="text-secondary" />

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-primary">
              Administrator
            </p>
            <p className="text-xs text-secondary">
              Business Owner
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
