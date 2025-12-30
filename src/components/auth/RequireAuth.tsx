import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

const RequireAuth: React.FC = () => {
  const isLoggedIn = typeof window !== 'undefined' && (
    !!sessionStorage.getItem('access_token') || sessionStorage.getItem('isLoggedin') === 'true'
  );
  const location = useLocation();
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
};

export default RequireAuth;
