import React, { useEffect, useState } from 'react';
import axios from '../../api/client';

const AdminDashboard = () => {
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOverview = async () => {
            try {
                const res = await axios.get('/api/admin/analytics/overview');
                setOverview(res.data.overview);
            } catch (err) {
                console.error("Failed to load admin overview", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOverview();

        // Apply dark mode structurally to the body for admin scope
        document.body.classList.add('admin-mode');
        return () => {
            document.body.classList.remove('admin-mode');
        };
    }, []);

    if (loading) return <div className="admin-loading">Loading Dashboard...</div>;

    return (
        <div className="admin-dashboard">
            <header className="admin-page-header">
                <h1>System Overview</h1>
            </header>

            {overview ? (
                <div className="admin-grid">
                    <div className="admin-card">
                        <div className="admin-card-title">Active Students</div>
                        <div className="admin-card-value">{overview.totalActiveStudents}</div>
                    </div>
                    <div className="admin-card">
                        <div className="admin-card-title">Main Arena Participants</div>
                        <div className="admin-card-value">{overview.mainParticipants}</div>
                    </div>
                    <div className="admin-card">
                        <div className="admin-card-title">Side Arena Participants</div>
                        <div className="admin-card-value">{overview.sideParticipants}</div>
                    </div>
                    <div className="admin-card">
                        <div className="admin-card-title">Suspended Accounts</div>
                        <div className="admin-card-value">{overview.suspendedUsers}</div>
                    </div>
                    <div className="admin-card">
                        <div className="admin-card-title">Avg Hard Accuracy</div>
                        <div className="admin-card-value">{overview.hardQuestionAccuracy}%</div>
                    </div>
                    <div className="admin-card">
                        <div className="admin-card-title">Active Season Phase</div>
                        <div className="admin-card-value">{overview.activeSeasonId ? `Season ${overview.activeSeasonId}` : 'None'}</div>
                    </div>
                </div>
            ) : (
                <div className="admin-error">Failed to load system metrics.</div>
            )}
        </div>
    );
};

export default AdminDashboard;
