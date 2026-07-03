import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchQuizzes,
  createQuiz,
  updateQuiz,
  deleteQuiz,
} from "../redux/slices/quizSlice";
import { fetchQuestions } from "../redux/slices/questionSlice";

const emptyForm = { title: "", description: "", selectedQuestionIds: [] };

export default function ManageQuizzes() {
  const dispatch = useDispatch();
  const { list: quizzes, status, error } = useSelector((s) => s.quizzes);
  const { list: questions } = useSelector((s) => s.questions);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    dispatch(fetchQuizzes());
    dispatch(fetchQuestions());
  }, [dispatch]);

  const toggleQuestion = (id) => {
    setForm((prev) => ({
      ...prev,
      selectedQuestionIds: prev.selectedQuestionIds.includes(id)
        ? prev.selectedQuestionIds.filter((q) => q !== id)
        : [...prev.selectedQuestionIds, id],
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (quiz) => {
    setEditingId(quiz._id);
    setForm({
      title: quiz.title,
      description: quiz.description || "",
      selectedQuestionIds: quiz.questions.map((q) =>
        typeof q === "object" ? q._id : q
      ),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      questions: form.selectedQuestionIds,
    };

    if (editingId) {
      await dispatch(updateQuiz({ quizId: editingId, quizData: payload }));
    } else {
      await dispatch(createQuiz(payload));
    }
    resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this quiz?")) {
      dispatch(deleteQuiz(id));
    }
  };

  return (
    <div className="container">
      <h3 className="mb-3">Quizzes</h3>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* ── Form ─────────────────────────────────────────── */}
      <div className="card mb-4">
        <div className="card-header">
          <strong>{editingId ? "✏️ Edit Quiz" : "➕ Add New Quiz"}</strong>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Title:</label>
              <input
                type="text"
                className="form-control"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Description:</label>
              <input
                type="text"
                className="form-control"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>

            <div className="mb-4">
              <label className="form-label">
                Select Questions:{" "}
                <span className="text-muted small">
                  ({form.selectedQuestionIds.length} selected)
                </span>
              </label>
              <div
                className="border rounded p-2"
                style={{ maxHeight: "220px", overflowY: "auto" }}
              >
                {questions.length === 0 ? (
                  <p className="text-muted small mb-0">
                    No questions yet — add some in Manage Questions first.
                  </p>
                ) : (
                  questions.map((q) => (
                    <div className="form-check" key={q._id}>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id={`q-${q._id}`}
                        checked={form.selectedQuestionIds.includes(q._id)}
                        onChange={() => toggleQuestion(q._id)}
                      />
                      <label
                        className="form-check-label small"
                        htmlFor={`q-${q._id}`}
                      >
                        {q.text}
                      </label>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary flex-fill">
                {editingId ? "Update Quiz" : "Add Quiz"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetForm}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* ── Quiz list ─────────────────────────────────────── */}
      {status === "loading" && <p className="text-muted">Loading quizzes...</p>}

      <div>
        {quizzes.map((quiz) => (
          <div className="border rounded p-3 mb-2" key={quiz._id}>
            <h5 className="mb-1">{quiz.title}</h5>
            {quiz.description && (
              <p className="text-muted small mb-1">{quiz.description}</p>
            )}
            <p className="text-muted small mb-2">
              {quiz.questions.length} question(s)
            </p>
            <div className="d-flex gap-2">
              <button
                className="btn btn-warning btn-sm"
                onClick={() => handleEdit(quiz)}
              >
                Edit
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleDelete(quiz._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
