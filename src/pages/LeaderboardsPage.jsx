import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/client";
import { Award } from "lucide-react";

const LeaderboardPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [rankings, setRankings] = useState([]);
    const [season, setSeason] = useState(null);
    const [activeCategory, setActiveCategory] = useState("GLOBAL");

    const categories = [
        { label: "Main Arena", id: "GLOBAL" },
        { label: "Automotive Arena", id: "automotive" },
        { label: "Screen Arena", id: "cinema" },
        { label: "Knowledge Gauntlet", id: "gk" }
    ];

    const fetchLeaderboard = async (category) => {
        try {
            setLoading(true);
            setError("");

            const endpoint = category === "GLOBAL"
                ? "/api/leaderboards/global"
                : `/api/leaderboards/category/${encodeURIComponent(category)}`;

            const { data } = await apiClient.get(endpoint);
            setSeason(data.season);
            setRankings(data.rankings || []);
        } catch (err) {
            if (err.response?.status === 401) {
                setError("Session expired. Please login again.");
            } else {
                setError(err.response?.data?.message || "Failed to load leaderboards");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard(activeCategory);
    }, [activeCategory]);

    const handleCategoryChange = (cat) => {
        if (cat === activeCategory) return;
        setActiveCategory(cat);
    };

    // Compute countdown
    const getDaysLeft = () => {
        if (!season?.endDate) return 0;
        const diff = new Date(season.endDate).getTime() - Date.now();
        return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
    };

    return (
        <div className="quiz-container">
            <header className="premium-card" style={{ paddingBottom: 'var(--space-2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                        <h1 className="text-h1" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                            Academic Leaderboards
                        </h1>
                        <p className="text-muted" style={{ margin: 'var(--space-1) 0 0 0' }}>
                            Competitive Season {season?.seasonId ? `#${season.seasonId}` : 'Not Active'}
                        </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        {season?.endDate && (
                            <>
                                <div style={{ fontSize: 'var(--text-h1)', fontWeight: 'var(--fw-bold)', color: 'var(--color-primary)', lineHeight: 1 }}>
                                    {getDaysLeft()}
                                </div>
                                <div className="text-muted" style={{ textTransform: 'uppercase', fontSize: '12px', letterSpacing: '1px' }}>
                                    Days Left
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Category Filters */}
                <div style={{
                    display: 'flex',
                    gap: 'var(--space-2)',
                    marginTop: 'var(--space-4)',
                    overflowX: 'auto',
                    paddingBottom: 'var(--space-2)'
                }}>
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => handleCategoryChange(cat.id)}
                            style={{
                                background: activeCategory === cat.id ? 'var(--accent)' : 'transparent',
                                color: activeCategory === cat.id ? '#fff' : 'var(--text-muted)',
                                border: `1px solid ${activeCategory === cat.id ? 'var(--accent)' : 'var(--border-color)'}`,
                                padding: '6px 16px',
                                borderRadius: '50px',
                                fontSize: '14px',
                                fontWeight: 'var(--fw-medium)',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                                transition: 'all 200ms ease'
                            }}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            </header>

            <section>
                {error && <div className="text-danger premium-card">{error}</div>}

                {loading ? (
                    <div style={{ textAlign: 'center', padding: 'var(--space-6)' }} className="text-muted">Loading rankings...</div>
                ) : (
                    !season ? (
                        <div className="premium-card text-muted" style={{ textAlign: 'center', padding: 'var(--space-6)' }}>
                            No active season currently running. Check back later!
                        </div>
                    ) : (
                        rankings.length === 0 ? (
                            <div className="premium-card text-muted" style={{ textAlign: 'center', padding: 'var(--space-6)' }}>
                                No rankings yet in this category for the current season. Be the first!
                            </div>
                        ) : (
                            <div className="table-responsive">
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', minWidth: '600px', paddingBottom: 'var(--space-2)' }}>
                                    {rankings.map((r) => (
                                        <div
                                            key={r.fullName}
                                            className="premium-card"
                                            style={{
                                                padding: 'var(--space-3) var(--space-4)',
                                                marginBottom: 0,
                                                display: 'flex',
                                                alignItems: 'center',
                                                flexWrap: 'nowrap',
                                                gap: 'var(--space-4)',
                                                backgroundColor: activeCategory === "GLOBAL"
                                                    ? (r.rank === 1 ? 'rgba(251, 188, 4, 0.05)' : r.rank === 2 ? 'rgba(218, 220, 224, 0.05)' : r.rank === 3 ? 'rgba(248, 156, 81, 0.05)' : 'var(--card-secondary)')
                                                    : 'var(--card-secondary)',
                                                borderLeft: activeCategory === "GLOBAL" && r.rank <= 3
                                                    ? `4px solid ${r.rank === 1 ? '#fbbc04' : r.rank === 2 ? '#dadce0' : '#f89c51'}`
                                                    : (r.rank <= 3 ? '4px solid var(--accent)' : '1px solid var(--border-color)'),
                                                borderTop: activeCategory === "GLOBAL" ? '2px solid var(--accent)' : '1px solid var(--border-color)'
                                            }}
                                        >
                                            <div style={{
                                                width: '40px',
                                                fontSize: r.rank <= 3 ? 'var(--text-h2)' : 'var(--text-body)',
                                                fontWeight: 'var(--fw-bold)',
                                                color: r.rank <= 3 ? (r.rank === 1 ? '#fbbc04' : r.rank === 2 ? '#9aa0a6' : '#f89c51') : 'var(--color-text-muted)',
                                                textAlign: 'center',
                                                display: 'flex',
                                                justifyContent: 'center',
                                                alignItems: 'center'
                                            }}>
                                                {r.rank <= 3 ? (
                                                    <Award size={24} />
                                                ) : (
                                                    `#${r.rank}`
                                                )}
                                            </div>

                                            <div
                                                style={{ flex: 1, cursor: 'pointer' }}
                                                onClick={() => navigate(`/profile/${r.displayName}`)}
                                            >
                                                <div className="text-h3" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    {r.displayName || r.fullName}
                                                    {r.isVerified && (
                                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#1da1f2' }}>
                                                            <path d="M22 11.08V12a10 10 10 0 1 1-5.93-9.14"></path>
                                                            <polyline points="22 4 12 14.01 9 11.01"></polyline>
                                                        </svg>
                                                    )}
                                                </div>
                                                <div className="text-muted" style={{ fontSize: '13px', marginTop: '4px' }}>
                                                    {activeCategory === "GLOBAL"
                                                        ? `${r.totalAttempts} Graded Attempts | ${r.auraPoints} Accumulated Aura`
                                                        : `${r.auraPoints} Category Aura Points`
                                                    }
                                                </div>
                                            </div>

                                            <div style={{ textAlign: 'right' }}>
                                                <div style={{ fontSize: '20px', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
                                                    {r.auraPoints}
                                                </div>
                                                <div className="text-muted" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                                    {activeCategory === "GLOBAL" ? "AURA POINTS" : "SIDE AURA"}
                                                </div>
                                            </div>

                                            {/* Rank Change Indicator placeholder */}
                                            <div style={{ width: '50px', textAlign: 'right', fontSize: '14px', fontWeight: 'var(--fw-bold)', color: activeCategory === "GLOBAL" && r.rank === 1 ? 'var(--success)' : 'var(--text-muted)' }}>
                                                {r.rank === 1 && activeCategory === "GLOBAL" ? '↑' : ''}
                                            </div>

                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    )
                )}
            </section>

            <div style={{ textAlign: 'center', marginTop: 'var(--space-5)' }}>
                <button className="premium-btn premium-btn-outline" onClick={() => navigate('/student')}>Back to Dashboard</button>
            </div>
        </div>
    );
};

export default LeaderboardPage;
