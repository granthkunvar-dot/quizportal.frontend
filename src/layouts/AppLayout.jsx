import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AppLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand">Quiz Portal</div>

        <nav className="topnav">
          {user?.role === "admin" && <Link to="/admin">Admin</Link>}

          {(user?.role === "instructor" || user?.role === "admin") && (
            <Link to="/instructor">Instructor</Link>
          )}

          {(user?.role === "student" || user?.role === "admin") && (
            <Link to="/student">Student</Link>
          )}
        </nav>

        <div className="session-area">
          <span className="session-user">
            {user?.name || "User"} ({user?.role || "guest"})
          </span>

          <button className="btn btn-light" type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="page-shell">{children}</main>
    </div>
  );
};

export default AppLayout;