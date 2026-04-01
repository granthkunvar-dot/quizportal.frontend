import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import apiClient from '../../api/client';
import '../../styles/AdminTheme.css';

const BulkCreateQuizPage = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Form State
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [rawText, setRawText] = useState(location.state?.initialRawText || '');
    const [expectedCount, setExpectedCount] = useState(15);

    // Processing State
    const [parsedData, setParsedData] = useState(null);
    const [error, setError] = useState('');
    const [isParsing, setIsParsing] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);

    const handleParse = async (e) => {
        e.preventDefault();
        setError('');
        setParsedData(null);
        setIsParsing(true);

        if (!title.trim() || !category) {
            setError('Title and Category are required before parsing.');
            setIsParsing(false);
            return;
        }

        try {
            const res = await apiClient.post('/api/admin/quizzes/bulk-parse', { rawText, expectedCount });
            setParsedData(res.data.parsedData);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to parse text. Please check the formatting rules.');
        } finally {
            setIsParsing(false);
        }
    };

    const handlePublish = async () => {
        if (!parsedData) return;
        setIsPublishing(true);
        setError('');

        try {
            await apiClient.post('/api/admin/quizzes/bulk-publish', {
                title,
                category,
                rawText,
                expectedCount
            });
            // Redirect back to quizzes list on success
            navigate('/admin/quizzes');
        } catch (err) {
            setError(err.response?.data?.message || 'Publishing failed. The transaction was rolled back.');
            setIsPublishing(false);
        }
    };

    return (
        <div className="admin-page-container">
            <div className="admin-page-header">
                <h1 className="admin-page-title">Bulk Import Quiz</h1>
                <p className="admin-page-subtitle">Paste formatted text to generate a full quiz instantly.</p>
            </div>

            {error && (
                <div className="admin-error-banner">
                    <strong>Validation Error:</strong> {error}
                </div>
            )}

            <div className="admin-bulk-form-container">
                <div className="admin-panel">
                    <h2 className="admin-panel-title">1. Quiz Metadata</h2>
                    <form className="admin-vertical-form">
                        <div className="form-group">
                            <label>Quiz Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g., Core Systems Architecture"
                                className="admin-input"
                            />
                        </div>

                        <div className="form-group-row">
                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Category (Mandatory)</label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="admin-select"
                                >
                                    <option value="">-- Select Arena --</option>
                                    <option value="main">Main Championship</option>
                                    <option value="automotive">Automotive (Side)</option>
                                    <option value="cinema">Cinema (Side)</option>
                                    <option value="gk">General Knowledge (Side)</option>
                                </select>
                            </div>

                            <div className="form-group" style={{ flex: 1 }}>
                                <label>Expected Questions</label>
                                <input
                                    type="number"
                                    value={expectedCount}
                                    onChange={(e) => setExpectedCount(parseInt(e.target.value) || 15)}
                                    className="admin-input"
                                    min="1"
                                    max="100"
                                />
                            </div>
                        </div>
                    </form>
                </div>

                <div className="admin-panel">
                    <h2 className="admin-panel-title">2. Raw Quiz Content</h2>
                    <p className="admin-helper-text">
                        Format: `1. Question Text \n a) Option \n Ans: A`<br />
                        Supports `*` or `(correct)` suffixes on options as well.
                    </p>
                    <textarea
                        className="admin-monospace-textarea"
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                        placeholder="1. What is React?&#10;a) A database&#10;b) A frontend library&#10;c) An OS&#10;d) A language&#10;Ans: B&#10;&#10;2. ..."
                        rows={15}
                    />
                    <div className="admin-form-actions">
                        <button
                            className="admin-btn admin-btn-primary"
                            onClick={handleParse}
                            disabled={isParsing || !rawText.trim()}
                        >
                            {isParsing ? 'Parsing...' : 'Analyze & Preview'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Preview Section */}
            {parsedData && (
                <div className="admin-panel admin-preview-panel mt-6">
                    <div className="admin-preview-header">
                        <h2 className="admin-panel-title">3. Structure Preview (Ready to Publish)</h2>
                        <button
                            className="admin-btn admin-btn-success"
                            onClick={handlePublish}
                            disabled={isPublishing}
                        >
                            {isPublishing ? 'Publishing Transaction...' : 'Confirm & Publish Quiz'}
                        </button>
                    </div>

                    <div className="admin-preview-accordion">
                        {parsedData.map((q, idx) => (
                            <div key={idx} className="admin-preview-question">
                                <div className="preview-q-header">
                                    <span className="preview-q-num">Q{idx + 1}</span>
                                    <span className="preview-q-text">{q.question_text}</span>
                                    <span className={`preview-q-diff badge-${q.difficulty}`}>{q.difficulty}</span>
                                </div>
                                <div className="preview-q-options">
                                    {q.options.map((opt, oIdx) => (
                                        <div key={oIdx} className={`preview-opt ${opt.is_correct ? 'preview-opt-correct' : ''}`}>
                                            <span className="opt-letter">{String.fromCharCode(65 + oIdx)}.</span>
                                            <span className="opt-text">{opt.text}</span>
                                            {opt.is_correct && <span className="opt-badge">Correct</span>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

        </div>
    );
};

export default BulkCreateQuizPage;
