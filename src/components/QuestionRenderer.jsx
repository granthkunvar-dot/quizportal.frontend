import React from 'react';

// Common Option Renderer for Radio Buttons
const OptionList = ({ questionId, options, selectedOption, onChange }) => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
            {options?.map((opt) => (
                <label
                    key={opt.optionId}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                        cursor: 'pointer',
                        padding: 'var(--space-2)',
                        borderRadius: 'var(--radius-sm)',
                        border: `1px solid ${selectedOption === opt.optionId ? 'var(--color-primary)' : 'var(--color-border)'}`,
                        backgroundColor: selectedOption === opt.optionId ? '#e8f0fe' : 'transparent',
                        transition: 'background-color var(--transition-fast), border-color var(--transition-fast)'
                    }}
                >
                    <input
                        type="radio"
                        name={`question-${questionId}`}
                        value={opt.optionId}
                        checked={selectedOption === opt.optionId}
                        onChange={() => onChange(questionId, opt.optionId)}
                        style={{ accentColor: 'var(--color-primary)', transform: 'scale(1.2)' }}
                    />
                    <span className="text-body" style={{ margin: 0 }}>{opt.optionText}</span>
                </label>
            ))}
        </div>
    );
};

// 1. MCQ_TEXT / single_choice (Standard)
const MCQRenderer = ({ question, selectedOption, onChange }) => {
    return (
        <div>
            <p className="text-body text-h3">{question.questionText}</p>
            <OptionList
                questionId={question.questionId}
                options={question.options}
                selectedOption={selectedOption}
                onChange={onChange}
            />
        </div>
    );
};

// 2. CODE_REVIEW
const CodeReviewRenderer = ({ question, selectedOption, onChange }) => {
    const codeSnippet = question.metadata?.code_snippet;

    return (
        <div>
            <p className="text-body text-h3">{question.questionText}</p>
            {codeSnippet && (
                <div style={{
                    backgroundColor: '#1e1e1e',
                    color: '#d4d4d4',
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-sm)',
                    fontFamily: 'monospace',
                    whiteSpace: 'pre-wrap',
                    marginBottom: 'var(--space-3)',
                    overflowX: 'auto',
                    fontSize: 'var(--text-sm)',
                    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)'
                }}>
                    {codeSnippet}
                </div>
            )}
            <OptionList
                questionId={question.questionId}
                options={question.options}
                selectedOption={selectedOption}
                onChange={onChange}
            />
        </div>
    );
};

// 3. CASE_STUDY
const CaseStudyRenderer = ({ question, selectedOption, onChange }) => {
    const caseText = question.metadata?.case_text;

    return (
        <div>
            {caseText && (
                <div style={{
                    backgroundColor: '#f1f3f4',
                    padding: 'var(--space-3)',
                    borderLeft: '4px solid var(--color-primary)',
                    borderRadius: '0 var(--radius-sm) var(--radius-sm) 0',
                    marginBottom: 'var(--space-3)'
                }}>
                    <p className="text-body" style={{ margin: 0, fontStyle: 'italic', color: 'var(--color-text-muted)' }}>
                        {caseText}
                    </p>
                </div>
            )}
            <p className="text-body text-h3">{question.questionText}</p>
            <OptionList
                questionId={question.questionId}
                options={question.options}
                selectedOption={selectedOption}
                onChange={onChange}
            />
        </div>
    );
};

// 4. ARCH_DECISION
const ArchDecisionRenderer = ({ question, selectedOption, onChange }) => {
    const diagram = question.metadata?.context_diagram;
    const constraints = question.metadata?.constraints;

    return (
        <div>
            <p className="text-body text-h3">{question.questionText}</p>
            <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-2)',
                marginBottom: 'var(--space-3)',
                padding: 'var(--space-2)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)'
            }}>
                {diagram && (
                    <div>
                        <strong className="text-sm">System Context:</strong>
                        <p className="text-body" style={{ margin: 'var(--space-1) 0 0 0' }}>{diagram}</p>
                    </div>
                )}
                {constraints && (
                    <div>
                        <strong className="text-sm">Design Constraints:</strong>
                        <p className="text-body text-danger" style={{ margin: 'var(--space-1) 0 0 0' }}>{constraints}</p>
                    </div>
                )}
            </div>
            <OptionList
                questionId={question.questionId}
                options={question.options}
                selectedOption={selectedOption}
                onChange={onChange}
            />
        </div>
    );
};

// 5. BUG_TRIAGE
const BugTriageRenderer = ({ question, selectedOption, onChange }) => {
    const bugReport = question.metadata?.bug_report;
    const stackTrace = question.metadata?.stack_trace;

    return (
        <div>
            <p className="text-body text-h3">{question.questionText}</p>

            <div style={{ marginBottom: 'var(--space-3)', border: '1px solid var(--color-danger)', borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                <div style={{ backgroundColor: '#fce8e6', padding: 'var(--space-2)', borderBottom: '1px solid var(--color-danger)' }}>
                    <strong className="text-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span role="img" aria-label="bug">🐛</span> Ticket: Production Incident
                    </strong>
                </div>
                <div style={{ padding: 'var(--space-2)' }}>
                    {bugReport && (
                        <p className="text-sm" style={{ margin: '0 0 var(--space-2) 0' }}><strong>User Report:</strong> {bugReport}</p>
                    )}
                    {stackTrace && (
                        <div style={{
                            backgroundColor: '#202124',
                            color: '#ff9900',
                            padding: 'var(--space-2)',
                            borderRadius: 'var(--radius-sm)',
                            fontFamily: 'monospace',
                            whiteSpace: 'pre-wrap',
                            fontSize: '12px'
                        }}>
                            {stackTrace}
                        </div>
                    )}
                </div>
            </div>

            <OptionList
                questionId={question.questionId}
                options={question.options}
                selectedOption={selectedOption}
                onChange={onChange}
            />
        </div>
    );
};

const QuestionRenderer = ({ question, selectedOption, onChange }) => {
    switch (question.questionType) {
        case 'CODE_REVIEW': return <CodeReviewRenderer question={question} selectedOption={selectedOption} onChange={onChange} />;
        case 'CASE_STUDY': return <CaseStudyRenderer question={question} selectedOption={selectedOption} onChange={onChange} />;
        case 'ARCH_DECISION': return <ArchDecisionRenderer question={question} selectedOption={selectedOption} onChange={onChange} />;
        case 'BUG_TRIAGE': return <BugTriageRenderer question={question} selectedOption={selectedOption} onChange={onChange} />;
        case 'MCQ_TEXT':
        case 'single_choice':
        case 'multiple_choice':
        case 'true_false':
        default:
            return <MCQRenderer question={question} selectedOption={selectedOption} onChange={onChange} />;
    }
};

export default QuestionRenderer;
