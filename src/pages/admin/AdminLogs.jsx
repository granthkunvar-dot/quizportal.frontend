import React, { useEffect, useState } from 'react';
import axios from '../../api/client';

const AdminLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await axios.get('/api/admin/audit-logs');
                setLogs(res.data.logs);
            } catch (err) {
                console.error("Failed to load logs", err);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, []);

    if (loading) return <div className="admin-loading">Loading Audit Logs...</div>;

    return (
        <div className="admin-logs">
            <header className="admin-page-header">
                <h1>Audit Logs</h1>
            </header>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Time</th>
                            <th>Admin</th>
                            <th>Action</th>
                            <th>Entity</th>
                            <th>Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map(log => (
                            <tr key={log.id}>
                                <td>{new Date(log.created_at).toLocaleString()}</td>
                                <td>{log.admin_name} <br /><small>(ID: {log.admin_id})</small></td>
                                <td><strong>{log.action_type}</strong></td>
                                <td>{log.entity_type} {log.entity_id ? `(#${log.entity_id})` : ''}</td>
                                <td>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--admin-text-muted)' }}>
                                        {log.after_state && `New: ${log.after_state.substring(0, 50)}...`}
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

export default AdminLogs;
