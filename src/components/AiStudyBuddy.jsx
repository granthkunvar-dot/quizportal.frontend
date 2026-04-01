import React, { useState } from 'react';
import { Sparkles, Loader2, Bot, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import apiClient from '../api/client';

const AiStudyBuddy = () => {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState('');
  const [answers, setAnswers] = useState({}); // { qIndex: selectedOptionIndex }

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setIsGenerating(true);
    setError('');
    setQuestions([]);
    setAnswers({});

    try {
      const res = await apiClient.post('/api/student/practice-quiz', {
        topic,
        count: 5
      }, { withCredentials: true });

      console.log("AI Response:", res.data);

      if (res.data && res.data.questions && res.data.questions.length > 0) {
        setQuestions(res.data.questions);
      } else {
        setError("No practice questions could be generated. Try a different topic.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to connect to the AI Study Buddy.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectOption = (qIndex, optIndex) => {
    // Lock answer if already answered
    if (answers[qIndex] !== undefined) return;
    setAnswers(prev => ({ ...prev, [qIndex]: optIndex }));
  };

  const handleFinish = () => {
    setQuestions([]);
    setAnswers({});
    setTopic('');
    setError('');
  };

  // Setup View
  if (questions.length === 0) {
    return (
      <section className="card action-card" style={{ 
        background: 'rgba(15, 23, 42, 0.6)', 
        backdropFilter: 'blur(16px)', 
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.05)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow effect matching the premium violet theme */}
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '150px', height: '150px', background: 'var(--accent)', filter: 'blur(80px)', opacity: 0.3, zIndex: 0 }}></div>
        
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: 'rgba(124, 58, 237, 0.2)', padding: '10px', borderRadius: '12px', color: 'var(--accent)' }}>
              <Bot size={28} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>AI Study Buddy</h3>
              <p className="muted" style={{ margin: 0, fontSize: '0.9rem' }}>Generate a safe, unranked practice set.</p>
            </div>
          </div>

          {error && <div style={{ color: 'var(--danger)', fontSize: '0.9rem', background: 'rgba(239, 68, 68, 0.1)', padding: '8px 12px', borderLeft: '3px solid var(--danger)', borderRadius: '4px' }}>{error}</div>}

          <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '8px' }}>
            <div>
              <input 
                type="text" 
                placeholder="What do you want to master today? (e.g., React Hooks)" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                required
                style={{ 
                  width: '100%', 
                  padding: '12px 16px', 
                  background: 'rgba(0,0,0,0.2)', 
                  border: '1px solid rgba(255,255,255,0.1)', 
                  borderRadius: '8px', 
                  color: 'white',
                  outline: 'none',
                  fontSize: '1rem',
                  fontFamily: 'inherit'
                }}
              />
            </div>
            <button 
              type="submit" 
              className="premium-btn" 
              disabled={isGenerating || !topic.trim()}
              style={{ padding: '12px', width: '100%', display: 'flex', justifyContent: 'center', gap: '8px' }}
            >
              {isGenerating ? <Loader2 className="spinner" size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={18} />}
              {isGenerating ? 'Synthesizing...' : 'Generate Practice Quiz'}
            </button>
          </form>
        </div>
        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      </section>
    );
  }

  // Active Quiz View
  return (
    <section className="card" style={{ 
      background: 'rgba(15, 23, 42, 0.6)', 
      backdropFilter: 'blur(16px)', 
      WebkitBackdropFilter: 'blur(16px)',
      border: '1px solid rgba(255,255,255,0.05)',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '16px' }}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.25rem', fontWeight: 600 }}>
          <Bot size={24} color="var(--accent)" /> Practice: <span style={{ color: 'var(--text-primary)' }}>{topic}</span>
        </h3>
        <span className="muted" style={{ fontSize: '0.875rem' }}>{Object.keys(answers).length} / {questions.length} Answered</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
        {questions.map((q, qIndex) => {
          const isAnswered = answers[qIndex] !== undefined;
          const selectedOpt = answers[qIndex];
          const isCorrectChoice = selectedOpt === q.correctIndex;

          return (
            <div key={qIndex} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 500, lineHeight: 1.5 }}>
                <span style={{ color: 'var(--accent)', marginRight: '8px', fontWeight: 700 }}>Q{qIndex + 1}.</span> {q.question}
              </h4>
              
              <div style={{ display: 'grid', gap: '10px' }}>
                {q.options.map((opt, oIndex) => {
                  let optStyle = {
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255,255,255,0.05)',
                    background: 'rgba(255,255,255,0.02)',
                    cursor: isAnswered ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s ease',
                    userSelect: 'none'
                  };

                  if (isAnswered) {
                    if (oIndex === q.correctIndex) {
                      optStyle.background = 'rgba(16, 185, 129, 0.15)'; // emerald
                      optStyle.borderColor = 'rgba(16, 185, 129, 0.4)';
                      optStyle.color = '#10b981';
                    } else if (oIndex === selectedOpt) {
                      optStyle.background = 'rgba(239, 68, 68, 0.15)'; // rose
                      optStyle.borderColor = 'rgba(239, 68, 68, 0.4)';
                      optStyle.color = '#ef4444';
                    } else {
                      optStyle.opacity = 0.5;
                    }
                  }

                  return (
                    <div 
                      key={oIndex} 
                      onClick={() => handleSelectOption(qIndex, oIndex)}
                      style={optStyle}
                      onMouseEnter={(e) => {
                        if(!isAnswered) {
                          e.currentTarget.style.transform = 'translateY(-2px)';
                          e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if(!isAnswered) {
                          e.currentTarget.style.transform = 'translateY(0)';
                          e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                        }
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ 
                          width: '24px', height: '24px', borderRadius: '4px', 
                          background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                          fontSize: '0.8rem', fontWeight: 600
                        }}>
                          {String.fromCharCode(65 + oIndex)}
                        </span>
                        {opt}
                      </span>
                      {isAnswered && oIndex === q.correctIndex && <CheckCircle2 size={18} color="#10b981" />}
                      {isAnswered && oIndex === selectedOpt && !isCorrectChoice && <XCircle size={18} color="#ef4444" />}
                    </div>
                  );
                })}
              </div>

              {/* Explanation Dropdown */}
              {isAnswered && (
                <div style={{ 
                  marginTop: '4px', 
                  padding: '16px', 
                  background: 'rgba(15, 23, 42, 0.8)', 
                  borderRadius: '8px',
                  borderLeft: `4px solid ${isCorrectChoice ? '#10b981' : '#ef4444'}`,
                  animation: 'fadeIn 0.4s ease-out',
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                }}>
                  <p style={{ margin: 0, display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.95rem', lineHeight: 1.5 }}>
                    <Bot size={20} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ color: 'var(--text-primary)' }}>{q.explanation}</span>
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <button 
          onClick={handleFinish} 
          className="btn outline-btn" 
          style={{ width: '100%', padding: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', background: 'transparent', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.2s', fontWeight: 600 }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          Finish Practice <ArrowRight size={18} />
        </button>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
};

export default AiStudyBuddy;
