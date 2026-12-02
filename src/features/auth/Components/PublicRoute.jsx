import { Navigate, Outlet } from 'react-router-dom';

import useCurrentUser from '../hooks/useCurrentUser';

const PublicRoute = () => {
  const { data: user, isLoading, isError } = useCurrentUser();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-accent border-t-transparent" />
      </div>
    );
  }

  // Already authenticated? Go to the dashboard.
  if (!isError && user) {
    return <Navigate to="/" replace />;
  }

  // Not authenticated? Allow access to login.
  return <Outlet />;
};

export default PublicRoute;