import React, { useEffect, useState } from 'react';
import axios from '../../api/client';

const AdminSeasons = () => {
    const [seasons, setSeasons] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSeasons = async () => {
            try {
                const res = await axios.get('/api/admin/seasons');
                setSeasons(res.data.seasons);
            } catch (err) {
                console.error("Failed to load seasons", err);
            } finally {
                setLoading(false);
            }
        };
        fetchSeasons();
    }, []);

    const forceClose = async () => {
        if (!window.confirm("WARNING: This will immediately close the active season, process all leaderboards, assign titles, and start a new season. Are you absolutely sure?")) return;

        try {
            await axios.post('/api/admin/seasons/force-close');
            alert('Season closed successfully. Leaderboards processed.');
            window.location.reload();
        } catch (err) {
            alert('Error closing season: ' + err.response?.data?.message || err.message);
        }
    };

    if (loading) return <div className="admin-loading">Loading Seasons...</div>;

    return (
        <div className="admin-seasons">
            <header className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1>Season Management</h1>
                <button onClick={forceClose} className="admin-btn admin-btn-danger">
                    Force Close Active Season
                </button>
            </header>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Season ID</th>
                            <th>Status</th>
                            <th>Start Date</th>
                            <th>End Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {seasons.map(s => (
                            <tr key={s.season_id}>
                                <td>{s.season_id}</td>
                                <td>
                                    {s.is_active === 1
                                        ? <span style={{ color: 'var(--admin-success)', fontWeight: 'bold' }}>ACTIVE</span>
                                        : 'CLOSED'}
                                </td>
                                <td>{new Date(s.start_date).toLocaleString()}</td>
                                <td>{new Date(s.end_date).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminSeasons;
