import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  clearError,
} from "../redux/slices/questionSlice";

const emptyForm = {
  text: "",
  options: ["", "", "", ""],
  // correctAnswerDisplay: 1-based (what user sees: 1,2,3,4)
  // correctAnswerIndex:   0-based (what API expects: 0,1,2,3)
  correctAnswerDisplay: 1,
};

export default function ManageQuestions() {
  const dispatch = useDispatch();
  const { list: questions, status, error } = useSelector((s) => s.questions);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    dispatch(fetchQuestions());
  }, [dispatch]);

  const handleOptionChange = (idx, value) => {
    const newOptions = [...form.options];
    newOptions[idx] = value;
    setForm({ ...form, options: newOptions });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    dispatch(clearError());
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(clearError());

    const filledOptions = form.options.filter((o) => o.trim() !== "");

    // Convert 1-based display → 0-based for API
    const correctAnswerIndex = Number(form.correctAnswerDisplay) - 1;

    if (correctAnswerIndex < 0 || correctAnswerIndex >= filledOptions.length) {
      alert(`Correct Answer must be between 1 and ${filledOptions.length}`);
      return;
    }

    const payload = {
      text: form.text,
      options: filledOptions,
      correctAnswerIndex,
      keywords: [],
    };

    if (editingId) {
      dispatch(updateQuestion({ id: editingId, questionData: payload }));
    } else {
      dispatch(createQuestion(payload));
    }

    resetForm();
  };

  const handleEdit = (q) => {
    setEditingId(q._id);
    setForm({
      text: q.text,
      // Pad to 4 options so all input boxes appear
      options: [...q.options, "", "", "", ""].slice(0, 4),
      // Convert 0-based DB value → 1-based display
      correctAnswerDisplay: q.correctAnswerIndex + 1,
    });
    // Scroll to form
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this question?")) {
      dispatch(deleteQuestion(id));
    }
  };

  const filledCount = form.options.filter((o) => o.trim() !== "").length;

  return (
    <div className="container">
      <h3 className="mb-3">Questions</h3>

      {error && (
        <div className="alert alert-danger alert-dismissible">
          {error}
          <button className="btn-close" onClick={() => dispatch(clearError())} />
        </div>
      )}

      {/* ── Form ─────────────────────────────────────────── */}
      <div className="card mb-4">
        <div className="card-header">
          <strong>{editingId ? "✏️ Edit Question" : "➕ Add New Question"}</strong>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Question Text:</label>
              <input
                type="text"
                className="form-control"
                value={form.text}
                onChange={(e) => setForm({ ...form, text: e.target.value })}
                placeholder="e.g. What is the capital of France?"
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Options:</label>
              {form.options.map((opt, idx) => (
                <div className="input-group mb-2" key={idx}>
                  <span className="input-group-text">{idx + 1}</span>
                  <input
                    type="text"
                    className="form-control"
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Option ${idx + 1}${idx < 2 ? " (required)" : " (optional)"}`}
                    required={idx < 2}
                  />
                </div>
              ))}
            </div>

            <div className="mb-4">
              <label className="form-label">
                Correct Answer:{" "}
                <span className="text-muted small">
                  (enter 1–{filledCount || 4}, matching the option number above)
                </span>
              </label>
              <input
                type="number"
                className="form-control"
                min="1"
                max={filledCount || 4}
                value={form.correctAnswerDisplay}
                onChange={(e) =>
                  setForm({ ...form, correctAnswerDisplay: e.target.value })
                }
                required
              />
              {form.correctAnswerDisplay >= 1 &&
                form.options[form.correctAnswerDisplay - 1] && (
                  <div className="form-text text-success">
                    ✓ Correct answer:{" "}
                    <strong>{form.options[form.correctAnswerDisplay - 1]}</strong>
                  </div>
                )}
            </div>

            <div className="d-flex gap-2">
              <button type="submit" className="btn btn-primary flex-fill">
                {editingId ? "Update Question" : "Add Question"}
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

      {/* ── Question list ─────────────────────────────────── */}
      {status === "loading" && <p className="text-muted">Loading questions...</p>}

      <div>
        {questions.map((q) => (
          <div className="border rounded p-3 mb-2" key={q._id}>
            <h5 className="mb-2">{q.text}</h5>
            <ul className="mb-2">
              {q.options.map((opt, idx) => (
                <li
                  key={idx}
                  className={
                    idx === q.correctAnswerIndex ? "fw-bold text-success" : ""
                  }
                >
                  {idx + 1}. {opt}
                  {idx === q.correctAnswerIndex && " ✓"}
                </li>
              ))}
            </ul>
            <div className="d-flex gap-2">
              <button
                className="btn btn-warning btn-sm"
                onClick={() => handleEdit(q)}
              >
                Edit
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => handleDelete(q._id)}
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
