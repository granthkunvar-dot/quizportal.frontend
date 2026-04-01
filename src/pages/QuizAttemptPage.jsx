import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import apiClient from "../api/client";
import QuestionRenderer from "../components/QuestionRenderer";
import ResultOverlay from "../components/ResultOverlay";
import { Trophy, Sparkles, Loader2 } from "lucide-react";

const ATTEMPT_CACHE_KEY = "quiz-attempt-cache";

const formatSeconds = (seconds) => {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const QuizAttemptPage = () => {
  const { quizId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const cachedState = useMemo(() => {
    if (location.state) return location.state;
    const raw = sessionStorage.getItem(`${ATTEMPT_CACHE_KEY}-${quizId}`);
    return raw ? JSON.parse(raw) : null;
  }, [location.state, quizId]);

  const [quiz] = useState(cachedState?.quiz || null);
  const [attempt] = useState(cachedState?.attempt || null);
  const [questions] = useState(cachedState?.questions || []);
  const [answers, setAnswers] = useState(() => {
    const initial = {};
    (cachedState?.questions || []).forEach((q) => {
      initial[q.questionId] = null;
    });
    return initial;
  });
  const [remaining, setRemaining] = useState(cachedState?.attempt?.remainingSeconds || 0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const autoSubmitLock = useRef(false);

  const [showOverlay, setShowOverlay] = useState(false);
  const [resultPayload, setResultPayload] = useState(null);

  const [feedback, setFeedback] = useState(null);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  useEffect(() => {

    if (!quiz || !attempt || questions.length === 0) {
      navigate("/student", { replace: true });
    }
  }, [quiz, attempt, questions, navigate]);

  useEffect(() => {
    if (!attempt?.deadline || submitted) return undefined;

    const tick = () => {
      const diff = Math.floor((new Date(attempt.deadline).getTime() - Date.now()) / 1000);
      setRemaining(Math.max(0, diff));
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [attempt, submitted]);

  useEffect(() => {
    if (remaining !== 0 || submitted || autoSubmitLock.current) return;
    autoSubmitLock.current = true;
    handleSubmit(true);
  }, [remaining, submitted]);

  useEffect(() => {
    const feedbackAttemptId = result?.attempt?.attemptId || attempt?.attemptId;
    if (submitted && feedbackAttemptId) {
      setFeedbackLoading(true);
      apiClient.get(`/api/student/attempt/${feedbackAttemptId}/feedback`)
        .then(res => setFeedback(res.data.feedback))
        .catch(err => setFeedbackError(err.response?.data?.message || "Failed to load AI feedback."))
        .finally(() => setFeedbackLoading(false));
    }
  }, [submitted, result?.attempt?.attemptId, attempt?.attemptId]);

  const handleAnswerChange = (questionId, optionId) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async (auto = false) => {
    if (!attempt || submitting || submitted) return;

    setSubmitting(true);
    setError("");

    try {
      const payload = {
        answers: Object.entries(answers).map(([questionId, optionId]) => ({
          questionId: Number(questionId),
          optionId: optionId ? Number(optionId) : null
        }))
      };
      const { data } = await apiClient.post(`/api/student/attempt/${attempt.attemptId}/submit`, payload);
      setResult(data);
      if (data.resultPayload) {
        setResultPayload(data.resultPayload);
        setShowOverlay(true);
      }
      setSubmitted(true);
      sessionStorage.removeItem(`${ATTEMPT_CACHE_KEY}-${quizId}`);
      if (auto) setError("Time is up. Quiz auto-submitted.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit quiz");
      autoSubmitLock.current = false;
    } finally {
      setSubmitting(false);
    }
  };

  if (!quiz || !attempt) return null;

  const answeredCount = Object.values(answers).filter(v => v !== null).length;
  const progressPercent = Math.round((answeredCount / questions.length) * 100) || 0;

  return (
    <div className="quiz-container">
      {/* Sticky Top Header */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'var(--color-bg)', paddingBottom: 'var(--space-3)' }}>
        <header className="premium-card" style={{ marginBottom: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 className="text-h2" style={{ margin: 0 }}>{quiz.title}</h1>
            <p className="text-muted" style={{ margin: 'var(--space-1) 0 0 0' }}>Attempt #{attempt.attemptId}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 'var(--text-h2)', fontWeight: 'var(--fw-bold)', color: remaining <= 60 ? 'var(--color-danger)' : 'var(--color-text)', fontFamily: 'monospace' }}>
              {formatSeconds(remaining)}
            </div>
            <div className="text-muted" style={{ fontSize: '12px' }}>Time Remaining</div>
          </div>
        </header>

        {/* Progress Bar */}
        <div style={{ height: '4px', backgroundColor: 'var(--color-border)', width: '100%', marginTop: 'var(--space-1)', borderRadius: '2px', overflow: 'hidden' }}>
          <div style={{ height: '100%', backgroundColor: 'var(--color-primary)', width: `${progressPercent}%`, transition: 'width var(--transition-base)' }}></div>
        </div>
        <div style={{ textAlign: 'center', fontSize: '10px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
          {answeredCount} of {questions.length} answered
        </div>

        {error && (
          <div style={{ marginTop: 'var(--space-2)', padding: 'var(--space-2)', backgroundColor: submitted ? 'var(--color-success)' : '#fce8e6', color: submitted ? '#fff' : 'var(--color-danger)', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontSize: 'var(--text-sm)' }}>
            {error}
          </div>
        )}
      </div>

      {!submitted ? (
        <div style={{ marginTop: 'var(--space-3)' }}>
          {questions.map((question) => (
            <article className="premium-card" key={question.questionId}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '8px', borderBottom: '1px solid var(--color-border)', paddingBottom: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
                <strong className="text-primary" style={{ color: 'var(--color-primary)', fontWeight: 'var(--fw-bold)' }}>
                  Question {question.orderIndex}
                </strong>
                <span className="text-muted" style={{ fontSize: 'var(--text-sm)' }}>
                  {question.points} {question.points === 1 ? 'pt' : 'pts'} • {question.difficulty.toUpperCase()}
                </span>
              </div>

              <QuestionRenderer
                question={question}
                selectedOption={answers[question.questionId]}
                onChange={handleAnswerChange}
              />
            </article>
          ))}

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 'var(--space-5)', marginBottom: 'var(--space-8)' }}>
            <button
              className="premium-btn"
              style={{ padding: '16px 48px', fontSize: '18px' }}
              type="button"
              onClick={() => handleSubmit(false)}
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Technical Assessment"}
            </button>
          </div>
        </div>
      ) : (
        <section className="premium-card" style={{ marginTop: 'var(--space-4)', textAlign: 'center', padding: 'var(--space-6) var(--space-4)' }}>
          <div style={{ marginBottom: 'var(--space-2)' }}>
            <Trophy size={48} className="text-primary" />
          </div>
          <h2 className="text-h1" style={{ marginBottom: 'var(--space-1)' }}>Assessment Complete</h2>
          <p className="text-muted" style={{ marginBottom: 'var(--space-4)' }}>Your submission has been securely recorded and transactionally graded.</p>

          <div style={{ backgroundColor: '#f8f9fa', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4)', display: 'inline-block', minWidth: '300px', marginBottom: 'var(--space-5)' }}>
            <div className="text-muted" style={{ textTransform: 'uppercase', letterSpacing: '1px', fontSize: '12px', marginBottom: 'var(--space-1)' }}>Final Score</div>
            <div style={{ fontSize: '48px', fontWeight: 'var(--fw-bold)', color: 'var(--color-primary)', lineHeight: 1 }}>
              {result?.attempt?.score ?? 0} <span style={{ fontSize: '24px', color: 'var(--color-text-muted)', fontWeight: 'var(--fw-normal)' }}>/ {result?.attempt?.maxScore ?? 0}</span>
            </div>
          </div>
          
          <div style={{ maxWidth: '600px', margin: '0 auto var(--space-5) auto', textAlign: 'left' }}>
            <div className="premium-card" style={{ padding: 'var(--space-4)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 'var(--space-2)' }}>
                <Sparkles className="text-primary" size={24} />
                <h3 className="text-h3" style={{ margin: 0 }}>AI Performance Analysis</h3>
              </div>
              
              {feedbackLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--color-text-muted)' }}>
                  <Loader2 className="spinner" size={20} style={{ animation: 'spin 1s linear infinite' }} />
                  <span>Analyzing your performance...</span>
                </div>
              ) : feedbackError ? (
                <div style={{ color: 'var(--color-danger)' }}>{feedbackError}</div>
              ) : (
                <p style={{ margin: 0, lineHeight: 1.6 }}>{feedback}</p>
              )}
            </div>
          </div>

          <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          
          <button className="premium-btn" type="button" onClick={() => navigate("/student/leaderboards")}>
            View Leaderboards
          </button>
          <span style={{ margin: '0 8px' }}></span>
          <button className="premium-btn premium-btn-outline" type="button" onClick={() => navigate("/student")}>
            Back to Dashboard
          </button>
        </section>
      )}

      {showOverlay && resultPayload && (
        <ResultOverlay
          resultPayload={resultPayload}
          onClose={() => setShowOverlay(false)}
        />
      )}
    </div>
  );
};

export default QuizAttemptPage;
