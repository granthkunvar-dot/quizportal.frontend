import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Swords, Trophy, Flame, Target } from "lucide-react";
import AiStudyBuddy from "../components/AiStudyBuddy";
import "../styles/StudentDashboard.css"; // Custom dashboard styling

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await apiClient.get('/api/student/dashboard/live-stats');
        setStats(res.data);
      } catch (err) {
        console.error("Failed to load live stats:", err);
        setError("Failed to load dashboard metrics.");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Countdown Timer
  useEffect(() => {
    if (!stats?.seasonEndDate) return;

    const calculateTimeLeft = () => {
      const now = new Date();
      const end = new Date(stats.seasonEndDate);
      const diff = end - now;

      if (diff <= 0) return "Season Finished";

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      return `${days}d ${hours}h`;
    };

    setTimeLeft(calculateTimeLeft());
    const minInterval = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 60000);

    return () => clearInterval(minInterval);
  }, [stats]);

  if (loading) return (
    <div className="dashboard-container stack">
      <header className="dashboard-header card skeleton" style={{ height: '120px' }}></header>
      <div className="dashboard-grid">
        <div className="dashboard-main stack">
          <section className="card action-card skeleton" style={{ height: '200px' }}></section>
          <section className="card action-card skeleton" style={{ height: '200px' }}></section>
        </div>
        <div className="dashboard-sidebar stack">
          <section className="card stats-card skeleton" style={{ height: '180px' }}></section>
          <section className="card rival-card skeleton" style={{ height: '140px' }}></section>
        </div>
      </div>
    </div>
  );

  return (
    <div className="dashboard-container stack">
      <header className="dashboard-header card broadcast-divider">
        <div className="header-content">
          <div>
            <h2 className="dashboard-title">Welcome back, {user?.displayName || user?.fullName?.split(' ')[0]}</h2>
            <p className="muted">The arena awaits your next move.</p>
          </div>
          <div className="season-countdown">
            <span className="countdown-label">Season Ends In:</span>
            <span className="countdown-value">{timeLeft}</span>
          </div>
        </div>
      </header>

      {error && <div className="error-box">{error}</div>}

      <div className="dashboard-grid">
        {/* Left Column: Actions */}
        <div className="dashboard-main stack">
          <section className="card action-card premium-card">
            <div className="action-icon"><Swords size={32} /></div>
            <h3>Championship Arena</h3>
            <p className="muted">Compete in the main event to rank up globally.</p>
            <button className="premium-btn action-btn" onClick={() => navigate('/student/quizzes')}>
              Enter Arena
            </button>
          </section>

          <section className="card action-card">
            <div className="action-icon"><Trophy size={32} /></div>
            <h3>Global Leaderboards</h3>
            <p className="muted">See where you stand among the top contenders.</p>
            <button className="btn outline-btn action-btn" onClick={() => navigate('/student/leaderboards')}>
              View Ranks
            </button>
          </section>

          <AiStudyBuddy />
        </div>

        {/* Right Column: Live Stats / Prestige */}
        <div className="dashboard-sidebar stack">

          {/* Rank & Momentum Panel */}
          <section className="card stats-card">
            <h4 className="stats-header">Current Standing</h4>
            <div className="rank-display">
              <span className="rank-number">{stats?.currentRank ? `#${stats.currentRank}` : 'Unranked'}</span>
              {stats?.momentum !== 0 && stats?.currentRank && (
                <span className={`momentum-badge ${stats.momentum > 0 ? 'up' : 'down'}`}>
                  {stats.momentum > 0 ? '▲' : '▼'} {Math.abs(stats.momentum)} from yesterday
                </span>
              )}
            </div>

            <div className="streak-display">
              <span className="streak-icon" style={{ display: 'flex', alignItems: 'center' }}><Flame size={20} color="var(--warning)" /></span>
              <span className="streak-text"><strong>{stats?.streak || 0} Day</strong> Streak</span>
            </div>
          </section>

          {/* Rival Panel */}
          {stats?.rival ? (
            <section className="card rival-card">
              <h4 className="stats-header rival-target" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Target size={18} /> Next Target</h4>
              <div className="rival-info">
                <span className="rival-name">{stats.rival.name}</span>
                <span className="rival-rank">Rank #{stats.rival.rank}</span>
              </div>
              <div className="rival-objective">
                <span className="aura-gap">+{Math.ceil(stats.rival.auraToBeat)} Aura</span> to overtake
              </div>
            </section>
          ) : (
            <section className="card rival-card empty-target">
              <h4 className="stats-header">Next Target</h4>
              <p className="muted" style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
                {stats?.currentRank === 1 ? 'You are the Rank 1 Champion. Maintain your lead.' : 'Play a match to establish a rival target.'}
              </p>
            </section>
          )}

        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;