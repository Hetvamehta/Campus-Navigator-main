import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock } from 'lucide-react';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="h-full w-full flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles) {
    const userRole = user?.role?.toLowerCase();
    const normalizedAllowed = allowedRoles.map(r => r.toLowerCase());
    if (!userRole || !normalizedAllowed.includes(userRole)) {
      return (
        <div className="bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/40 rounded-3xl p-8 text-center space-y-4 max-w-lg mx-auto my-12 animate-fadeIn">
          <Lock className="h-10 w-10 text-rose-500 dark:text-rose-400 mx-auto" />
          <div>
            <h3 className="font-extrabold text-lg text-rose-800 dark:text-rose-300 tracking-tight">Access Restricted</h3>
            <p className="text-sm text-rose-700 dark:text-rose-400 font-medium mt-1">
              Your role (<strong className="capitalize">{user?.role}</strong>) does not have permission to access this area.
            </p>
          </div>
        </div>
      );
    }
  }

  return children;
}
