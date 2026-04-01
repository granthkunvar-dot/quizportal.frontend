import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import apiClient from "../api/client";
import { Link } from "react-router-dom";
import { Crown, Diamond, Award, Shield, Swords, Sparkles, Trophy, Gamepad2, Flame, Zap, Car, Film, Brain, Medal, Rocket } from "lucide-react";
import "../styles/profile.css";

export default function ProfilePage() {
    const { user } = useAuth();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [displayAura, setDisplayAura] = useState(0);

    // Edit Profile State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editDisplayName, setEditDisplayName] = useState("");
    const [editSpecialization, setEditSpecialization] = useState("");
    const [editAvatarFile, setEditAvatarFile] = useState(null);
    const [isUpdating, setIsUpdating] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                const { data } = await apiClient.get("/api/student/profile");
                setProfileData(data);
                if (data?.profile) {
                    setEditDisplayName(data.profile.displayName || "");
                    setEditSpecialization(data.profile.specialization || "");
                }
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load profile");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    // Count-up animation for lifetime aura
    useEffect(() => {
        if (profileData?.profile?.lifetimeAura) {
            const target = parseFloat(profileData.profile.lifetimeAura);
            const duration = 1200; // ms
            const steps = 60;
            const stepTime = duration / steps;
            let currentStep = 0;

            const interval = setInterval(() => {
                currentStep++;
                const progress = currentStep / steps;
                // easeOutQuart
                const ease = 1 - Math.pow(1 - progress, 4);
                setDisplayAura((target * ease).toFixed(0));

                if (currentStep >= steps) {
                    clearInterval(interval);
                    setDisplayAura(target.toFixed(0));
                }
            }, stepTime);
            return () => clearInterval(interval);
        }
    }, [profileData]);

    if (loading) {
        return <div className="quiz-container"><div className="text-muted" style={{ textAlign: 'center', padding: 'var(--space-6)' }}>Loading Profile...</div></div>;
    }

    if (error) {
        return <div className="quiz-container"><div className="premium-card text-danger">{error}</div></div>;
    }

    if (!profileData) return null;

    const { profile, advancedStats, activeSeason, history, sideHistory, achievements } = profileData;

    // Rank Emblem logic
    const getRankEmblem = (percentile, seasonsPlayed) => {
        if (seasonsPlayed === 0 || percentile === null || percentile === undefined) {
            return { icon: <Shield size={16} />, label: "Unranked", color: "var(--text-muted)" };
        }
        if (percentile >= 95) return { icon: <Crown size={16} />, label: "Crown", color: "#fbbc04" };
        if (percentile >= 90) return { icon: <Diamond size={16} />, label: "Platinum", color: "#4DD0E1" };
        if (percentile >= 75) return { icon: <Award size={16} />, label: "Gold", color: "#fbbc04" };
        if (percentile >= 50) return { icon: <Award size={16} />, label: "Silver", color: "#dadce0" };
        return { icon: <Award size={16} />, label: "Bronze", color: "#f89c51" };
    };

    const emblem = getRankEmblem(profile.percentile, advancedStats.seasonsPlayed);

    // Tournament Badge Logic
    const getBadgeClass = (title) => {
        switch (title) {
            case "Aura Farmer": return "badge-gold";
            case "IQ Monster": return "badge-silver";
            case "RizzGod": return "badge-bronze";
            case "The Warlord": return "badge-red";
            case "System Slayer": return "badge-blue";
            default: return "";
        }
    };

    const classTarget = 15;
    const currentAttempts = advancedStats.totalAttempts || 0;
    const classUnlocked = currentAttempts >= classTarget;
    const classProgressPercent = Math.min((currentAttempts / classTarget) * 100, 100);

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setIsUpdating(true);
        setError("");

        try {
            const formData = new FormData();
            formData.append("displayName", editDisplayName);
            formData.append("specialization", editSpecialization);
            if (editAvatarFile) {
                formData.append("avatar", editAvatarFile);
            }

            // Using standard axios/fetch with multipart form data automatically serializes through apiClient
            await apiClient.put("/api/student/profile", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });

            // Reload profile
            const { data } = await apiClient.get("/api/student/profile");
            setProfileData(data);
            setIsEditModalOpen(false);
            setEditAvatarFile(null);
        } catch (err) {
            alert(err.response?.data?.message || "Failed to update profile. Please ensure image is < 2MB and name is alphanumeric.");
        } finally {
            setIsUpdating(false);
        }
    };

    const getApiBaseUrl = () => {
        return import.meta.env.VITE_API_URL || "http://localhost:5000";
    };

    return (
        <div className="quiz-container" style={{ maxWidth: '900px' }}>

            {/* 1. TOP: IDENTITY BANNER */}
            <header className="premium-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                    {profile.profilePictureUrl ? (
                        <img
                            src={`${getApiBaseUrl()}${profile.profilePictureUrl}`}
                            alt="Avatar"
                            style={{
                                width: '72px', height: '72px', borderRadius: '50%', objectFit: 'cover',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                            }}
                        />
                    ) : (
                        <div style={{
                            width: '72px', height: '72px', borderRadius: '50%',
                            backgroundColor: 'var(--accent)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            color: 'white', fontSize: '28px', fontWeight: 'bold',
                            boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                        }}>
                            {profile.displayName.charAt(0).toUpperCase()}
                        </div>
                    )}

                    <div>
                        <h1 className="text-h1" style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                            {profile.displayName}
                            {profile.isVerified && (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#1da1f2' }}>
                                    <path d="M22 11.08V12a10 10 10 0 1 1-5.93-9.14"></path>
                                    <polyline points="22 4 12 14.01 9 11.01"></polyline>
                                </svg>
                            )}
                            {achievements?.some(a => a.key === 'TOP_1_PERCENT') && (
                                <span title="Top 1% Elite" style={{ color: '#fbbc04' }}>
                                    <Sparkles size={24} />
                                </span>
                            )}
                        </h1>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginTop: '6px', fontSize: '13px' }}>
                            <span className="text-muted" style={{ fontStyle: 'italic' }}>
                                {profile.specialization || "Undeclared Specialization"}
                            </span>
                            <span style={{ color: 'var(--border-color)' }}>|</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: emblem.color, fontWeight: 'bold', textTransform: 'uppercase' }}>
                                {emblem.icon} {emblem.label}
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
                            <div><strong>{profile.followerCount || 0}</strong> Followers</div>
                            <div><strong>{profile.followingCount || 0}</strong> Following</div>
                            <div style={{ color: 'var(--accent)' }}><strong>{profile.reputationScore || 0}</strong> Reputation</div>
                        </div>
                    </div>
                </div>

                <div>
                    <button
                        className="premium-btn premium-btn-outline"
                        onClick={() => setIsEditModalOpen(true)}
                        style={{ padding: '8px 16px', fontSize: '13px' }}
                    >
                        Edit Profile
                    </button>
                </div>
            </header>

            {/* 2. MIDDLE: ARENA POWER PANEL */}
            <div className="premium-card arena-power-panel" style={{
                textAlign: 'center',
                padding: 'var(--space-6) var(--space-4)',
                marginBottom: 'var(--space-4)',
                position: 'relative'
            }}>
                {/* The spotlight is rendered via CSS ::before pseudo element when data-theme=dark */}
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div className="text-muted" style={{ textTransform: 'uppercase', letterSpacing: '3px', fontSize: '12px', fontWeight: 'var(--fw-bold)', marginBottom: 'var(--space-3)' }}>
                        Cumulative Dominance
                    </div>

                    <div className="aura-value">
                        {displayAura}
                    </div>

                    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
                        <div className="progress-bar-container">
                            <div className="progress-bar-fill" style={{ width: `${profile.percentile}%` }}>
                                <div className="shimmer-effect"></div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            <span>Top {profile.percentile ? (100 - profile.percentile).toFixed(1) : 100}% of Users</span>
                            <span>{profile.percentile}% Percentile</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. MIDDLE: PLAYER STAT ROW */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                <div className="premium-card hover-lift" style={{ padding: 'var(--space-3)', textAlign: 'center', marginBottom: 0 }}>
                    <div className="text-muted" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px' }}>Graded Attempts</div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', marginTop: '4px' }}>{advancedStats.totalAttempts}</div>
                </div>
                <div className="premium-card hover-lift" style={{ padding: 'var(--space-3)', textAlign: 'center', marginBottom: 0 }}>
                    <div className="text-muted" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px' }}>Seasons Played</div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', marginTop: '4px' }}>{advancedStats.seasonsPlayed}</div>
                </div>
                <div className="premium-card hover-lift" style={{ padding: 'var(--space-3)', textAlign: 'center', marginBottom: 0 }}>
                    <div className="text-muted" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px' }}>Best Rank</div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', marginTop: '4px' }}>{advancedStats.bestRank ? `#${advancedStats.bestRank}` : '—'}</div>
                </div>
                <div className="premium-card hover-lift" style={{ padding: 'var(--space-3)', textAlign: 'center', marginBottom: 0 }}>
                    <div className="text-muted" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px' }}>Hard Accuracy</div>
                    <div style={{ fontSize: '24px', fontWeight: 'bold', marginTop: '4px' }}>{advancedStats.hardAccuracy.toFixed(1)}%</div>
                </div>
            </div>

            {/* 4. BOTTOM GRID: SEASON STATUS & PLAYER CLASS */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)', marginBottom: 'var(--space-5)' }}>

                {/* CURRENT SEASON STATUS */}
                <div className="premium-card hover-lift badge-pulse" style={{ height: '100%', marginBottom: 0, position: 'relative', overflow: 'hidden' }}>
                    <h2 className="text-h3" style={{ textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px', color: 'var(--text-muted)' }}>Season Status</h2>
                    {activeSeason ? (
                        <div style={{ marginTop: 'var(--space-3)' }}>
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                                <span style={{ fontSize: '32px', fontWeight: '900', color: 'var(--accent)', lineHeight: 1 }}>{activeSeason.seasonAura.toFixed(0)}</span>
                                <span className="text-muted" style={{ fontWeight: 'bold', paddingBottom: '4px' }}>AURA</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-3)', fontSize: '14px', paddingBottom: '8px', borderBottom: '1px solid var(--border-color)' }}>
                                <span className="text-muted">Current Rank</span>
                                <span style={{ fontWeight: 'bold' }}>{activeSeason.rank} <span className="text-muted">/ {activeSeason.totalParticipants}</span></span>
                            </div>
                            <div style={{ marginTop: 'var(--space-3)' }}>
                                <Link to="/student/leaderboards" className="premium-btn premium-btn-outline" style={{ width: '100%', height: '36px' }}>
                                    Enter Arena view
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div style={{ marginTop: 'var(--space-4)', textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', fontWeight: 'bold' }}>Arena: Closed</div>
                            <div className="text-muted" style={{ marginTop: '4px' }}>Next Season Starts Soon</div>
                        </div>
                    )}
                </div>

                {/* PLAYER CLASS PROG */}
                <div className="premium-card hover-lift" style={{ height: '100%', marginBottom: 0 }}>
                    <h2 className="text-h3" style={{ textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px', color: 'var(--text-muted)' }}>Player Class</h2>

                    <div style={{ marginTop: 'var(--space-3)' }}>
                        {classUnlocked ? (
                            <div style={{ textAlign: 'center', marginTop: 'var(--space-3)' }}>
                                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}><Swords size={40} /></div>
                                <div style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--accent)' }}>Logic Survivor</div>
                            </div>
                        ) : (
                            <div>
                                <div style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--text-primary)' }}>CLASS LOCKED</div>
                                <div className="text-muted" style={{ fontSize: '13px', marginTop: '4px' }}>Complete {classTarget} graded attempts to unlock Logic Survivor.</div>
                                <div className="progress-bar-container" style={{ marginTop: 'var(--space-3)' }}>
                                    <div className="progress-bar-fill" style={{ width: `${classProgressPercent}%`, background: 'var(--text-muted)' }}></div>
                                </div>
                                <div style={{ textAlign: 'right', fontSize: '12px', marginTop: '4px', fontWeight: 'bold', color: 'var(--text-muted)' }}>
                                    {currentAttempts} / {classTarget}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* 5. FULL WIDTH BOTTOM: TOURNAMENT HISTORY STRIP */}
            <section>
                <h2 className="text-h3" style={{ textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>Tournament History</h2>

                {history.length === 0 ? (
                    <div className="premium-card text-muted" style={{ textAlign: 'center', padding: 'var(--space-5)' }}>
                        No history recorded yet.
                    </div>
                ) : (
                    <div className="table-responsive">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '600px', paddingBottom: 'var(--space-2)' }}>
                            {history.map((h) => {
                                if (h.status === 'absent') {
                                    return (
                                        <div key={h.seasonId} className="premium-card" style={{
                                            opacity: 0.5,
                                            border: '1px dashed var(--border-color)',
                                            padding: '12px var(--space-4)',
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'center',
                                            marginBottom: 0
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                                                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>Season {h.seasonId}</div>
                                                <div className="text-muted" style={{ fontSize: '12px' }}>{new Date(h.startDate).toLocaleDateString()}</div>
                                            </div>
                                            <div className="text-muted" style={{ fontStyle: 'italic', fontSize: '12px' }}>
                                                Did Not Participate
                                            </div>
                                        </div>
                                    );
                                }

                                const badgeClass = getBadgeClass(h.awardedTitle);

                                return (
                                    <div key={h.seasonId} className="premium-card hover-lift badge-pulse" style={{
                                        padding: '12px var(--space-4)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        marginBottom: 0
                                    }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', width: '25%' }}>
                                            <div style={{ fontWeight: 'bold', fontSize: '14px' }}>Season {h.seasonId}</div>
                                            <div className="text-muted" style={{ fontSize: '12px' }}>{new Date(h.startDate).toLocaleDateString()}</div>
                                        </div>

                                        <div style={{ width: '40%', display: 'flex', justifyContent: 'center', gap: 'var(--space-6)' }}>
                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ fontSize: '16px', fontWeight: 'bold' }}>{h.finalRank} <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 'normal' }}>/ {h.totalParticipants}</span></div>
                                            </div>

                                            <div style={{ textAlign: 'center' }}>
                                                <div style={{ fontSize: '16px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{h.seasonAura.toFixed(0)} aura</div>
                                            </div>
                                        </div>

                                        <div style={{ width: '35%', textAlign: 'right' }}>
                                            {h.awardedTitle ? (
                                                <div className={`badge-medal ${badgeClass}`}>
                                                    {badgeClass === 'badge-gold' && <Award size={16} />}
                                                    {badgeClass === 'badge-silver' && <Award size={16} />}
                                                    {badgeClass === 'badge-bronze' && <Award size={16} />}
                                                    {badgeClass === 'badge-red' && <Flame size={16} />}
                                                    {badgeClass === 'badge-blue' && <Zap size={16} />}
                                                    <span style={{ marginLeft: '4px' }}>{h.awardedTitle}</span>
                                                    <div className="shimmer-effect"></div>
                                                </div>
                                            ) : (
                                                <span className="text-muted" style={{ fontSize: '13px' }}>Unranked Division</span>
                                            )}
                                        </div>

                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </section>

            {/* 6. SIDE MODE ACHIEVEMENTS */}
            {sideHistory && sideHistory.length > 0 && (
                <section style={{ marginTop: 'var(--space-6)' }}>
                    <h2 className="text-h3" style={{ display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
                        <Gamepad2 size={16} /> Side Mode Achievements
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 'var(--space-3)' }}>
                        {sideHistory.map((h, i) => (
                            <div key={`${h.seasonId}-${h.category}`} className="premium-card hover-lift" style={{ padding: 'var(--space-3)', marginBottom: 0, display: 'flex', alignItems: 'center', gap: 'var(--space-3)', border: '1px solid var(--border-color)', background: 'var(--card-secondary)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {h.category === 'automotive' ? <Car size={24} /> : h.category === 'cinema' ? <Film size={24} /> : <Brain size={24} />}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 'bold', fontSize: '14px', color: 'var(--text-primary)' }}>{h.awardedTitle || 'Arena Specialist'}</div>
                                    <div className="text-muted" style={{ fontSize: '11px', marginTop: '2px', textTransform: 'uppercase' }}>{h.category} • Season {h.seasonId}</div>
                                </div>
                                <div style={{ textAlign: 'right', fontSize: '12px', fontWeight: 'bold', color: 'var(--text-muted)' }}>
                                    #{h.finalRank}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* 7. UNLOCKED ACHIEVEMENTS */}
            {achievements && achievements.length > 0 && (
                <section style={{ marginTop: 'var(--space-6)' }}>
                    <h2 className="text-h3" style={{ display: 'flex', alignItems: 'center', gap: '8px', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>
                        <Trophy size={16} /> Lifetime Achievements
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-3)' }}>
                        {achievements.map((ach) => {
                            let icon = <Medal size={28} />;
                            let name = ach.key;
                            let desc = "Unlocked via dominance";
                            let color = "var(--text-primary)";

                            switch (ach.key) {
                                case 'HARD_100':
                                    icon = <Brain size={28} />; name = "Galaxy Brain"; desc = "Answered 100 Hard questions"; color = "var(--danger)"; break;
                                case 'CONSISTENT_5_SEASONS':
                                    icon = <Shield size={28} />; name = "Veteran"; desc = "Competed in 5 Seasons"; color = "var(--text-muted)"; break;
                                case 'SIDE_WINNER_3':
                                    icon = <Flame size={28} />; name = "Arena Master"; desc = "Top 3 in 3 Side Modes"; color = "var(--warning)"; break;
                                case 'TOP_1_PERCENT':
                                    icon = <Sparkles size={28} />; name = "The Elite"; desc = "Reached top 1% lifetime aura"; color = "#fbbc04"; break;
                                case 'RANK_CLIMBER_20':
                                    icon = <Rocket size={28} />; name = "Ascendant"; desc = "Climbed 20 ranks in one day"; color = "var(--success)"; break;
                                default: break;
                            }

                            return (
                                <div key={ach.key} className="premium-card" style={{ padding: 'var(--space-3)', marginBottom: 0, border: `1px solid ${color}33`, background: 'var(--card-secondary)' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ display: 'flex', filter: `drop-shadow(0 0 5px ${color})`, color: color }}>
                                            {icon}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 'bold', fontSize: '13px', color: color }}>{name}</div>
                                            <div className="text-muted" style={{ fontSize: '11px', marginTop: '2px' }}>{desc}</div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* 8. EDIT PROFILE MODAL */}
            {isEditModalOpen && (
                <div className="modal-overlay" style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="premium-card" style={{ width: '450px', maxWidth: '90%', padding: 'var(--space-5)' }}>
                        <h2 className="text-h2" style={{ marginBottom: 'var(--space-4)' }}>Edit Profile</h2>
                        <form onSubmit={handleProfileUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '8px' }}>Display Name</label>
                                <input
                                    type="text"
                                    value={editDisplayName}
                                    onChange={(e) => setEditDisplayName(e.target.value)}
                                    className="premium-input"
                                    style={{ width: '100%', padding: '10px' }}
                                    placeholder="Alphanumeric, 3-30 chars"
                                    required
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '8px' }}>Bio / Specialization</label>
                                <input
                                    type="text"
                                    value={editSpecialization}
                                    onChange={(e) => setEditSpecialization(e.target.value)}
                                    className="premium-input"
                                    style={{ width: '100%', padding: '10px' }}
                                    placeholder="E.g. Frontend Engineer"
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '8px' }}>Profile Picture (Max 2MB)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setEditAvatarFile(e.target.files[0])}
                                    style={{ width: '100%', padding: '8px 0', color: 'var(--text-muted)' }}
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-3)' }}>
                                <button type="button" className="premium-btn" style={{ background: 'var(--card-secondary)', color: 'var(--text-primary)' }} onClick={() => setIsEditModalOpen(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="premium-btn" disabled={isUpdating}>
                                    {isUpdating ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
