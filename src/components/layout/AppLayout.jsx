import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { toggleSidebar } from '../../features/ui/uiSlice';

const AppLayout = () => {
  const dispatch = useDispatch();

  const sidebarOpen = useSelector(
    (state) => state.ui.sidebarOpen
  );

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">

      <Sidebar
        collapsed={!sidebarOpen}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onMobileMenuClick={() => setMobileOpen(true)}
          onSidebarToggle={() => dispatch(toggleSidebar())}
        />

        <main className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-[1800px] p-4 sm:p-6 lg:p-7">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
};

export default AppLayout;