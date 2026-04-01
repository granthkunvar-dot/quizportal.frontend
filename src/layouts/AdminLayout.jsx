import React, { useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import '../styles/AdminTheme.css';

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const { theme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return (
            <div className="admin-access-denied">
                <h2>Access Denied</h2>
                <p>You do not have permission to view this page.</p>
                <Link to="/login" className="admin-btn">Return to Login</Link>
            </div>
        );
    }

    const navItems = [
        { path: '/admin', label: 'Overview', icon: '📊' },
        { path: '/admin/users', label: 'Users', icon: '👥' },
        { path: '/admin/quizzes', label: 'Quizzes', icon: '📝' },
        { path: '/admin/quizzes/bulk-create', label: 'Bulk Import', icon: '⚡' },
        { path: '/admin/questions', label: 'Questions', icon: '❓' },
        { path: '/admin/seasons', label: 'Seasons', icon: '📅' },
        { path: '/admin/logs', label: 'Audit Logs', icon: '📋' },
    ];

    // Sync the local theme effect safely, mimicking document rules without bleeding class logic.
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        // Force body background to transparent so admin-root takes over visually if needed
        document.body.style.backgroundColor = 'transparent';

        // Ensure no arena-style background bleeds through
        document.body.classList.add('admin-active');

        return () => {
            document.body.style.backgroundColor = '';
            document.body.classList.remove('admin-active');
        }
    }, [theme]);

    return (
        <div className={`admin-root theme-${theme}`}>
            <div className="admin-layout">
                <aside className="admin-sidebar">
                    <div className="admin-sidebar-header">
                        <h2>QuizPortal Admin</h2>
                        <span className="admin-badge">{user.role === 'super_admin' ? 'Super Admin' : 'Admin'}</span>
                    </div>
                    <nav className="admin-nav">
                        {navItems.map(item => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`admin-nav-item ${location.pathname === item.path ? 'active' : ''}`}
                            >
                                <span className="admin-nav-icon">{item.icon}</span>
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                    <div className="admin-sidebar-footer">
                        <div className="admin-user-info">
                            <span className="admin-user-name">{user.fullName}</span>
                        </div>
                        <button onClick={handleLogout} className="admin-logout-btn">
                            Sign Out
                        </button>
                    </div>
                </aside>
                <main className="admin-main-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
