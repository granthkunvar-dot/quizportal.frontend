import React, { useEffect, useState } from 'react';
import axios from '../../api/client';

const AdminQuestions = () => {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchQuestions = async () => {
        try {
            const res = await axios.get('/api/admin/questions');
            setQuestions(res.data.questions);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuestions();
    }, []);

    const deleteQuestion = async (qId) => {
        if (!window.confirm("Are you sure you want to permanently delete this question?")) return;
        try {
            await axios.delete(`/api/admin/questions/${qId}`);
            fetchQuestions();
        } catch (err) {
            alert('Failed to delete question.');
        }
    };

    if (loading) return <div className="admin-loading">Loading Questions...</div>;

    return (
        <div className="admin-questions">
            <header className="admin-page-header">
                <h1>Question Bank Directory</h1>
            </header>

            <div className="admin-table-container">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Quiz</th>
                            <th>Question Text</th>
                            <th>Difficulty</th>
                            <th>Points</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {questions.map(q => (
                            <tr key={q.question_id}>
                                <td>{q.question_id}</td>
                                <td><span style={{ color: 'var(--admin-accent)' }}>{q.quiz_title}</span> <br /><small>ID: {q.quiz_id}</small></td>
                                <td style={{ maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    {q.question_text}
                                </td>
                                <td>
                                    <span style={{
                                        color: q.difficulty === 'hard' ? 'var(--admin-danger)' :
                                            q.difficulty === 'medium' ? 'var(--admin-warning)' : 'var(--admin-success)',
                                        textTransform: 'uppercase',
                                        fontSize: '0.8rem',
                                        fontWeight: 'bold'
                                    }}>
                                        {q.difficulty}
                                    </span>
                                </td>
                                <td>{q.points}</td>
                                <td>
                                    <button
                                        className="admin-btn admin-btn-danger"
                                        onClick={() => deleteQuestion(q.question_id)}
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
        </div>
    );
};

export default AdminQuestions;
