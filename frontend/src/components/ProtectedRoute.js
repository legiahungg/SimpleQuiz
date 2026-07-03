import React from "react";
import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

// requireAdmin = true → only admins can access
// requireAdmin = false → only non-admins (ordinary users) can access
// requireAdmin = undefined → any logged-in user can access
export default function ProtectedRoute({ children, requireAdmin }) {
  const { user } = useSelector((state) => state.auth);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin === true && !user.admin) {
    return <Navigate to="/dashboard" replace />;
  }

  if (requireAdmin === false && user.admin) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}
