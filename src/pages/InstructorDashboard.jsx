import { useState } from "react";
import apiClient from "../api/client";

const QUESTION_TYPES = [
  "single_choice",
  "multiple_choice",
  "short_answer",
  "true_false"
];

const InstructorDashboard = () => {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [quizForm, setQuizForm] = useState({ title: "", description: "" });
  const [createdQuiz, setCreatedQuiz] = useState(null);

  const [questionForm, setQuestionForm] = useState({
    quizId: "",
    questionText: "",
    questionType: "single_choice",
    points: 1,
    orderIndex: "",
    correctAnswer: ""
  });

  const [publishQuizId, setPublishQuizId] = useState("");
  const [resultsQuizId, setResultsQuizId] = useState("");
  const [results, setResults] = useState(null);

  const handleQuizForm = (event) => {
    setQuizForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleQuestionForm = (event) => {
    setQuestionForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const createQuiz = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      const { data } = await apiClient.post("/api/instructor/quizzes", quizForm);
      setCreatedQuiz(data.quiz);
      setQuestionForm((prev) => ({
        ...prev,
        quizId: String(data.quiz.quizId)
      }));
      setQuizForm({ title: "", description: "" });
      setMessage(`Quiz #${data.quiz.quizId} created`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create quiz");
    }
  };

  const addQuestion = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      const payload = {
        questionText: questionForm.questionText,
        questionType: questionForm.questionType,
        points: Number(questionForm.points),
        correctAnswer: questionForm.correctAnswer
      };

      if (questionForm.orderIndex) {
        payload.orderIndex = Number(questionForm.orderIndex);
      }

      const { data } = await apiClient.post(
        `/api/instructor/quizzes/${questionForm.quizId}/questions`,
        payload
      );
      setMessage(`Question #${data.question.questionId} added`);
      setQuestionForm((prev) => ({
        ...prev,
        questionText: "",
        correctAnswer: "",
        orderIndex: ""
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add question");
    }
  };

  const publishQuiz = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      await apiClient.patch(`/api/instructor/quizzes/${publishQuizId}/publish`);
      setMessage(`Quiz #${publishQuizId} published`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to publish quiz");
    }
  };

  const fetchResults = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setResults(null);
    try {
      const { data } = await apiClient.get(`/api/instructor/quizzes/${resultsQuizId}/results`);
      setResults(data);
      setMessage("Results loaded");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load results");
    }
  };

  return (
    <div className="stack">
      <section className="card">
        <h2>Instructor Dashboard</h2>
        <p className="muted">Create quizzes, add questions, publish, and inspect results.</p>
        {message && <div className="ok-box">{message}</div>}
        {error && <div className="error-box">{error}</div>}
      </section>

      <section className="card">
        <h3>Create Quiz</h3>
        <form className="inline-form" onSubmit={createQuiz}>
          <input
            name="title"
            placeholder="Quiz title"
            value={quizForm.title}
            onChange={handleQuizForm}
            required
          />
          <input
            name="description"
            placeholder="Description"
            value={quizForm.description}
            onChange={handleQuizForm}
          />
          <button className="btn" type="submit">
            Create Quiz
          </button>
        </form>
        {createdQuiz && <p className="muted">Last created quiz ID: {createdQuiz.quizId}</p>}
      </section>

      <section className="card">
        <h3>Add Question</h3>
        <form className="inline-form" onSubmit={addQuestion}>
          <input
            name="quizId"
            type="number"
            placeholder="Quiz ID"
            value={questionForm.quizId}
            onChange={handleQuestionForm}
            required
          />
          <input
            name="questionText"
            placeholder="Question text"
            value={questionForm.questionText}
            onChange={handleQuestionForm}
            required
          />
          <select
            name="questionType"
            value={questionForm.questionType}
            onChange={handleQuestionForm}
          >
            {QUESTION_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <input
            name="points"
            type="number"
            step="0.5"
            min="0.5"
            placeholder="Points"
            value={questionForm.points}
            onChange={handleQuestionForm}
            required
          />
          <input
            name="orderIndex"
            type="number"
            min="1"
            placeholder="Order index (optional)"
            value={questionForm.orderIndex}
            onChange={handleQuestionForm}
          />
          <input
            name="correctAnswer"
            placeholder="Correct answer"
            value={questionForm.correctAnswer}
            onChange={handleQuestionForm}
            required
          />
          <button className="btn" type="submit">
            Add Question
          </button>
        </form>
      </section>

      <section className="card">
        <h3>Publish Quiz</h3>
        <form className="inline-form" onSubmit={publishQuiz}>
          <input
            type="number"
            min="1"
            placeholder="Quiz ID"
            value={publishQuizId}
            onChange={(event) => setPublishQuizId(event.target.value)}
            required
          />
          <button className="btn" type="submit">
            Publish
          </button>
        </form>
      </section>

      <section className="card">
        <h3>View Student Results</h3>
        <form className="inline-form" onSubmit={fetchResults}>
          <input
            type="number"
            min="1"
            placeholder="Quiz ID"
            value={resultsQuizId}
            onChange={(event) => setResultsQuizId(event.target.value)}
            required
          />
          <button className="btn" type="submit">
            Load Results
          </button>
        </form>

        {results && (
          <div className="results-block">
            <p>
              <strong>Quiz:</strong> {results.quiz?.title} (#{results.quiz?.quizId})
            </p>
            {results.attempts?.length ? (
              results.attempts.map((attempt) => (
                <div className="result-card" key={attempt.attemptId}>
                  <p>
                    <strong>Attempt:</strong> #{attempt.attemptId} | {attempt.student.fullName} (
                    {attempt.student.email}) | Score: {attempt.score ?? 0}
                  </p>
                  <ul className="answer-list">
                    {attempt.answers.map((answer) => (
                      <li key={answer.answerId}>
                        Q{answer.questionId}: {answer.answerText || "(empty)"} | Correct:{" "}
                        {answer.isCorrect ? "Yes" : "No"} | Points: {answer.awardedPoints ?? 0}
                      </li>
                    ))}
                  </ul>
                </div>
              ))
            ) : (
              <p className="muted">No attempts found for this quiz.</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default InstructorDashboard;
