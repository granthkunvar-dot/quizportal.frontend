import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, Loader2, X } from 'lucide-react';

const AdminQuizzes = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);

    const canGenerate = ['admin', 'super_admin', 'instructor'].includes(user?.role);

    // AI Generation State
    const [showAiModal, setShowAiModal] = useState(false);
    const [aiTopic, setAiTopic] = useState('');
    const [aiCount, setAiCount] = useState(5);
    const [isGenerating, setIsGenerating] = useState(false);
    const [aiError, setAiError] = useState('');

    const fetchQuizzes = async () => {
        try {
            const res = await axios.get('/api/admin/quizzes');
            setQuizzes(res.data.quizzes);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const handleGenerateAI = async (e) => {
        e.preventDefault();
        if (!aiTopic.trim()) {
            setAiError('Topic is required.');
            return;
        }
        setAiError('');
        setIsGenerating(true);

        try {
            const res = await axios.post('/api/admin/quizzes/generate-quiz', {
                topic: aiTopic,
                count: aiCount
            }, { withCredentials: true });

            const questions = res.data.questions;
            if (questions && questions.length > 0) {
                let newRawText = "";
                questions.forEach((q, idx) => {
                    newRawText += `${idx + 1}. ${q.question}\n`;
                    q.options.forEach((opt, oIdx) => {
                        const letter = String.fromCharCode(97 + oIdx); // a, b, c, d
                        newRawText += `${letter}) ${opt}\n`;
                    });
                    const correctLetter = String.fromCharCode(65 + q.correctIndex); // A, B, C, D
                    newRawText += `Ans: ${correctLetter}\n\n`;
                });
                
                setShowAiModal(false);
                setAiTopic('');
                setAiCount(5);
                navigate('/admin/quizzes/bulk-create', { state: { initialRawText: newRawText.trim() } });
            } else {
                setAiError('No questions generated. Try a different topic.');
            }
        } catch (err) {
            setAiError(err.response?.data?.message || 'Failed to generate quiz with AI.');
        } finally {
            setIsGenerating(false);
        }
    };

    const togglePublish = async (quiz) => {
        try {
            await axios.patch(`/api/admin/quizzes/${quiz.quiz_id}/status`, { is_published: quiz.is_published === 1 ? 0 : 1 });
            fetchQuizzes();
        } catch (err) {
            alert('Failed to modify publish status.');
        }
    };

    const deleteQuiz = async (quiz) => {
        if (!window.confirm(`Are you sure you want to permanently delete '${quiz.title}'?`)) return;
        try {
            await axios.delete(`/api/admin/quizzes/${quiz.quiz_id}`);
            fetchQuizzes();
        } catch (err) {
            alert('Failed to delete quiz.');
        }
    };

    if (loading) return <div className="admin-loading">Loading Quizzes...</div>;

    return (
        <div className="admin-quizzes">
            <header className="admin-page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ margin: 0 }}>Quiz Directory</h1>
                {canGenerate && (
                    <button 
                        className="admin-btn admin-btn-primary" 
                        type="button"
                        style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                        onClick={() => setShowAiModal(true)}
                    >
                        <Sparkles size={18} /> Generate with AI
                    </button>
                )}
            </header>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title & Details</th>
                            <th>Category</th>
                            <th>Questions</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {quizzes.map(q => (
                            <tr key={q.quiz_id}>
                                <td>{q.quiz_id}</td>
                                <td>
                                    <strong>{q.title}</strong><br />
                                    <small>By: {q.created_by_name}</small>
                                </td>
                                <td>{q.category.toUpperCase()}</td>
                                <td>{q.question_count}</td>
                                <td>
                                    <span style={{ color: q.is_published ? 'var(--admin-success)' : 'var(--admin-warning)', fontWeight: 'bold' }}>
                                        {q.is_published ? 'Published' : 'Draft'}
                                    </span>
                                </td>
                                <td>
                                    <button
                                        className="admin-btn"
                                        style={{ marginRight: '0.5rem', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                        onClick={() => togglePublish(q)}
                                    >
                                        {q.is_published ? 'Unpublish' : 'Publish'}
                                    </button>
                                    <button
                                        className="admin-btn admin-btn-danger"
                                        onClick={() => deleteQuiz(q)}
                                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showAiModal && (
                <div className="admin-modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="admin-panel" style={{ width: '400px', maxWidth: '90%', position: 'relative', margin: 0 }}>
                        <button onClick={() => setShowAiModal(false)} type="button" style={{ position: 'absolute', top: '16px', right: '16px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                            <X size={20} />
                        </button>
                        <h2 className="admin-panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: 'none', marginBottom: '16px' }}>
                            <Sparkles className="text-primary" size={20} /> AI Quiz Generator
                        </h2>
                        
                        {aiError && <div className="admin-error-banner" style={{ marginBottom: '16px' }}>{aiError}</div>}
                        
                        <form onSubmit={handleGenerateAI} className="admin-vertical-form">
                            <div className="form-group">
                                <label>Topic or Subject</label>
                                <input
                                    type="text"
                                    value={aiTopic}
                                    onChange={(e) => setAiTopic(e.target.value)}
                                    placeholder="e.g., Data Structures"
                                    className="admin-input"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Number of Questions</label>
                                <input
                                    type="number"
                                    value={aiCount}
                                    onChange={(e) => setAiCount(parseInt(e.target.value) || 5)}
                                    min="1"
                                    max="15"
                                    className="admin-input"
                                />
                            </div>
                            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                <button type="button" className="admin-btn" onClick={() => setShowAiModal(false)} disabled={isGenerating}>Cancel</button>
                                <button type="submit" className="admin-btn admin-btn-primary" disabled={isGenerating} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {isGenerating ? <Loader2 size={16} className="spinner" style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={16} />}
                                    {isGenerating ? 'Generating...' : 'Generate'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
    );
};

export default AdminQuizzes;
