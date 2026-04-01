import React, { useEffect, useState } from 'react';
import apiClient from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const AdminUsers = () => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchUsers = async () => {
        try {
            const res = await apiClient.get('/api/admin/users');
            setUsers(res.data.users);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const toggleStatus = async (user) => {
        const action = user.status === 'active' ? 'suspend' : 'reinstate';
        const msg = `Are you sure you want to ${action} user ${user.full_name}?`;
        if (!window.confirm(msg)) return;

        try {
            await apiClient.patch(`/api/admin/users/${user.user_id}/${action}`);
            fetchUsers();
        } catch (err) {
            alert('Failed to modify user status.');
        }
    };

    const toggleVerification = async (user) => {
        const action = user.is_verified ? 'revoke' : 'grant';
        const msg = `Are you sure you want to ${action} verification for ${user.display_name}?`;
        if (!window.confirm(msg)) return;

        try {
            await apiClient.patch(`/api/admin/users/${user.user_id}/toggle-verification`);
            fetchUsers();
        } catch (err) {
            alert('Failed to toggle verification status.');
        }
    };

    const changeRole = async (userId, oldRole, newRole) => {
        if (oldRole === newRole) return;
        if (!window.confirm(`Change role to ${newRole}?`)) return;

        try {
            await apiClient.patch(`/api/admin/users/${userId}/role`, { role: newRole });
            fetchUsers();
        } catch (err) {
            alert(err.response?.data?.message || 'Error changing role');
            fetchUsers();
        }
    };

    if (loading) return <div className="admin-loading">Loading Users...</div>;

    return (
        <div className="admin-users">
            <header className="admin-page-header">
                <h1>User Management</h1>
            </header>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Student ID</th>
                            <th>Name & Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Current Rank</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u.user_id}>
                                <td>{u.user_id}</td>
                                <td>
                                    <strong>{u.full_name}</strong> {u.is_verified ? '✔️' : ''}<br />
                                    <small className="text-muted" style={{ fontWeight: 'bold' }}>@{u.display_name}</small><br />
                                    <small>{u.email}</small>
                                </td>
                                <td>
                                    {currentUser.role === 'super_admin' ? (
                                        <select
                                            value={u.role}
                                            onChange={(e) => changeRole(u.user_id, u.role, e.target.value)}
                                            style={{ backgroundColor: 'transparent', color: 'inherit', border: '1px solid var(--admin-border-color)', borderRadius: '4px', padding: '4px' }}
                                        >
                                            <option value="student">Student</option>
                                            <option value="instructor">Instructor</option>
                                            <option value="admin">Admin</option>
                                            <option value="super_admin">Super Admin</option>
                                        </select>
                                    ) : (
                                        <span className="admin-badge">{u.role}</span>
                                    )}
                                </td>
                                <td>
                                    <span style={{ color: u.status === 'active' ? 'var(--admin-success)' : 'var(--admin-danger)', fontWeight: 'bold' }}>
                                        {u.status.toUpperCase()}
                                    </span>
                                </td>
                                <td>{u.current_rank ? `#${u.current_rank}` : 'Unranked'}</td>
                                <td>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {u.role !== 'super_admin' && (
                                            <button
                                                className={`admin-btn ${u.status === 'active' ? 'admin-btn-danger' : ''}`}
                                                onClick={() => toggleStatus(u)}
                                                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                            >
                                                {u.status === 'active' ? 'Suspend' : 'Reinstate'}
                                            </button>
                                        )}
                                        <button
                                            className={`admin-btn ${u.is_verified ? 'admin-btn-danger' : ''}`}
                                            onClick={() => toggleVerification(u)}
                                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: !u.is_verified ? 'var(--accent)' : 'transparent', border: !u.is_verified ? 'none' : '1px solid var(--admin-border-color)' }}
                                            title="Toggle Blue Tick"
                                        >
                                            {u.is_verified ? 'Unverify' : 'Verify'}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUsers;
