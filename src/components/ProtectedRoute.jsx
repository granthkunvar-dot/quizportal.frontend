import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // wait until session checked
  if (loading) {
    return <div className="page-shell">Checking session...</div>;
  }

  // not logged in
  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  // wrong role
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "admin") return <Navigate to="/admin" replace />;
    if (user.role === "instructor") return <Navigate to="/instructor" replace />;
    return <Navigate to="/student" replace />;
  }

  // allowed
  return children;
};

export default ProtectedRoute;