import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import authService from '../services/authService';

const AdminRoute = ({ children }) => {
  const isAdmin = authService.isAdmin();
  const location = useLocation();
  if (!isAdmin) {
    return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  }
  return children;
};

export default AdminRoute;


