import { Navigate, Outlet } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';

import useCurrentUser from '../hooks/useCurrentUser';

const ProtectedRoute = () => {
  const { data: user, isLoading, isError } = useCurrentUser();

  // Wait until the server verifies the session.
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoaderCircle className="animate-spin text-accent" size={32} />
      </div>
    );
  }

  // No valid session: redirect to login.
  if (isError || !user) {
    return <Navigate to="/login" replace />;
  }

  // Valid session: render the protected pages.
  return <Outlet />;
};

export default ProtectedRoute;