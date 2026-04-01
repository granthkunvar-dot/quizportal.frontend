// Navbar.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Brain, Globe, Moon, Sun } from "lucide-react";
import SearchBar from "./SearchBar";
import "../styles/navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsMobileMenuOpen(false);
    navigate("/login");
  };

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="nav-brand-group">
        <div className="nav-logo" onClick={() => navigate("/")} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Brain size={24} className="text-primary" /> QuizPortal
        </div>
        <div className="nav-mobile-actions">
          <button
            className="mobile-menu-btn"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation"
          >
            {isMobileMenuOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            )}
          </button>
        </div>
      </div>

      <div className={`nav-links ${isMobileMenuOpen ? "active" : ""}`}>
        <div className="nav-search-wrapper">
          <SearchBar />
        </div>
        <button
          className="nav-btn connect-btn"
          onClick={() => {
            closeMenu();
            window.dispatchEvent(new CustomEvent('open-global-chat'));
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Globe size={18} /> Connect
        </button>
        <Link to="/" onClick={closeMenu}>Home</Link>
        {!user ? (
          <>
            <Link to="/quizzes" onClick={closeMenu}>Quizzes</Link>
            <Link to="/scores" onClick={closeMenu}>Scores</Link>
          </>
        ) : (
          <>
            <Link to={user.role === 'admin' || user.role === 'super_admin' ? '/admin' : `/${user.role}`} onClick={closeMenu}>
              Dashboard
            </Link>
            {user.role === 'student' && (
              <>
                <Link to="/student/quizzes" onClick={closeMenu}>Quizzes</Link>
                <Link to="/student/leaderboards" onClick={closeMenu}>Leaderboards</Link>
              </>
            )}
            {(user.role === 'student' || user.role === 'admin') && (
              <Link to="/student/profile" onClick={closeMenu}>Profile</Link>
            )}
          </>
        )}

        {!user ? (
          <div className="nav-auth-group">
            <Link to="/login" className="nav-btn login" onClick={closeMenu}>Login</Link>
            <Link to="/signup" className="nav-btn signup" onClick={closeMenu}>Sign Up</Link>
          </div>
        ) : (
          <div className="nav-user-group">
            <span className="nav-username">
              {user.displayName || user.name || "User"}
            </span>
            <button onClick={handleLogout} className="nav-btn logout">
              Logout
            </button>
          </div>
        )}
        <button
          onClick={toggleTheme}
          className="theme-toggle"
          title="Toggle Theme"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
      </div>
    </nav>
  );
}