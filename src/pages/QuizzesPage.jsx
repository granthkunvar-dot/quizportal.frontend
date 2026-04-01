import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/client";
import PageTransition from "../components/PageTransition";
import { Trophy, Gamepad2, Car, Film, Brain } from "lucide-react";
import "../styles/quizzesPage.css";

const ATTEMPT_CACHE_KEY = "quiz-attempt-cache";

const normalizeQuiz = (q) => ({
    quizId: q.quizId ?? q.quiz_id ?? q.id,
    title: q.title ?? q.name ?? "Untitled Quiz",
    description: q.description ?? "",
    category: q.category ?? "main",
    instructorName: q.instructorName ?? q.instructor_name ?? "Unknown",
    questionCount: q.questionCount ?? q.questions_count ?? 0,
    timeLimitMinutes: q.timeLimitMinutes ?? q.time_limit_minutes ?? 0
});

export default function QuizzesPage() {
    const navigate = useNavigate();

    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const fetchQuizzes = async () => {
        try {
            setLoading(true);
            setError("");

            const res = await apiClient.get("/api/student/quizzes");
            const raw = res?.data?.quizzes ?? res?.data ?? [];
            const list = Array.isArray(raw) ? raw.map(normalizeQuiz) : [];

            setQuizzes(list);
        } catch (err) {
            if (err.response?.status === 401) {
                setError("Session expired. Please login again.");
            } else if (err.response?.status === 403) {
                setError("You are not allowed to access quizzes.");
            } else {
                setError(err.response?.data?.message || "Failed to load quizzes");
            }
            setQuizzes([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const startQuiz = async (quizId) => {
        setError("");
        setMessage("");

        try {
            const { data } = await apiClient.post(`/api/student/attempt/start/${quizId}`);

            const cache = {
                quiz: data.quiz,
                attempt: data.attempt,
                questions: data.questions
            };

            sessionStorage.setItem(`${ATTEMPT_CACHE_KEY}-${quizId}`, JSON.stringify(cache));
            navigate(`/student/quizzes/${quizId}/attempt`, { state: cache });

        } catch (err) {
            setError(err.response?.data?.message || "Failed to start quiz");
        }
    };

    const mainQuizzes = quizzes.filter(q => q.category === 'main');
    const autoQuizzes = quizzes.filter(q => q.category === 'automotive');
    const cinemaQuizzes = quizzes.filter(q => q.category === 'cinema');
    const gkQuizzes = quizzes.filter(q => q.category === 'gk');

    if (loading) {
        return (
            <PageTransition>
                <div className="stack">
                    <h2>Tournament Selection</h2>
                    <p>Loading arenas...</p>
                </div>
            </PageTransition>
        );
    }

    return (
        <PageTransition>
            <div className="stack" style={{ gap: 'var(--space-6)' }}>
                <header style={{ paddingBottom: 'var(--space-2)', borderBottom: '1px solid var(--border-color)' }}>
                    <h1 className="text-h2">Tournament Selection</h1>
                    <p className="text-muted">Choose your arena. Rise through the ranks.</p>
                </header>

                {error && <div className="error-box">{error}</div>}
                {message && <div className="ok-box">{message}</div>}

                {/* --- CHAMPIONSHIP ARENA --- */}
                <section>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-3)' }}>
                        <Trophy size={28} className="text-primary" />
                        <h2 className="text-h3" style={{ margin: 0 }}>Championship Arena</h2>
                    </div>

                    {mainQuizzes.length === 0 ? (
                        <p className="text-muted">No Championship modes currently active.</p>
                    ) : (
                        <div className="quiz-grid-responsive">
                            {mainQuizzes.map(quiz => (
                                <article key={quiz.quizId} className="premium-card quiz-card-main hover-lift">
                                    <div className="card-badge badge-premium" title="Main Arena mode with full Aura scaling">
                                        CHAMPIONSHIP MODE
                                    </div>
                                    <h3 style={{ paddingRight: '100px' }}>{quiz.title}</h3>
                                    <p className="text-muted" style={{ minHeight: '48px' }}>{quiz.description || "Enter the primary competitive arena."}</p>

                                    <div className="quiz-meta text-muted" style={{ marginBottom: 'var(--space-4)', fontSize: '12px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                            <span>Questions: {quiz.questionCount}</span>
                                            <span>Time: {quiz.timeLimitMinutes}m</span>
                                        </div>
                                    </div>

                                    <button
                                        className="premium-btn"
                                        style={{ width: '100%' }}
                                        onClick={() => startQuiz(quiz.quizId)}
                                    >
                                        Enter Arena
                                    </button>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {/* --- ARENA SIDE MODES --- */}
                <section>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-4)' }}>
                        <Gamepad2 size={28} className="text-muted" />
                        <h2 className="text-h3" style={{ margin: 0 }}>Arena Side Modes</h2>
                    </div>

                    <div className="stack" style={{ gap: 'var(--space-5)' }}>

                        {/* Automotive */}
                        {autoQuizzes.length > 0 && (
                            <div>
                                <h3 className="text-h4 text-muted" style={{ marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Car size={20} /> Automotive Arena
                                </h3>
                                <div className="quiz-grid-responsive">
                                    {autoQuizzes.map(quiz => (
                                        <SideCard key={quiz.quizId} quiz={quiz} startQuiz={startQuiz} />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Screen */}
                        {cinemaQuizzes.length > 0 && (
                            <div>
                                <h3 className="text-h4 text-muted" style={{ marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Film size={20} /> Screen Arena
                                </h3>
                                <div className="quiz-grid-responsive">
                                    {cinemaQuizzes.map(quiz => (
                                        <SideCard key={quiz.quizId} quiz={quiz} startQuiz={startQuiz} />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Knowledge */}
                        {gkQuizzes.length > 0 && (
                            <div>
                                <h3 className="text-h4 text-muted" style={{ marginBottom: 'var(--space-3)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Brain size={20} /> Knowledge Gauntlet
                                </h3>
                                <div className="quiz-grid-responsive">
                                    {gkQuizzes.map(quiz => (
                                        <SideCard key={quiz.quizId} quiz={quiz} startQuiz={startQuiz} />
                                    ))}
                                </div>
                            </div>
                        )}

                        {!autoQuizzes.length && !cinemaQuizzes.length && !gkQuizzes.length && (
                            <p className="text-muted">No Side Modes currently active.</p>
                        )}

                    </div>
                </section>

            </div>
        </PageTransition>
    );
}

function SideCard({ quiz, startQuiz }) {
    return (
        <article className="quiz-card-side hover-lift" style={{
            background: 'var(--card-secondary)',
            border: '1px solid var(--border-color)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-lg)',
            position: 'relative'
        }}>
            <div style={{ display: 'flex', gap: '4px', position: 'absolute', top: '12px', right: '12px' }}>
                <div className="card-badge badge-side" title="Side Modes use diminishing aura scaling.">
                    SIDE MODE
                </div>
            </div>

            <h4 style={{ paddingRight: '80px', marginBottom: '8px' }}>{quiz.title}</h4>
            <p className="text-muted" style={{ fontSize: '13px', marginBottom: 'var(--space-3)' }}>
                Questions: {quiz.questionCount} • {quiz.timeLimitMinutes}m
            </p>

            <button
                className="btn"
                style={{ width: '100%', padding: '10px', fontSize: '13px' }}
                onClick={() => startQuiz(quiz.quizId)}
            >
                Enter Match
            </button>
        </article>
    );
}
