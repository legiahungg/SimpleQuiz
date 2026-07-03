import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchQuizzes } from "../redux/slices/quizSlice";

export default function Dashboard() {
  const dispatch = useDispatch();
  const { list: quizzes, status } = useSelector((state) => state.quizzes);

  useEffect(() => {
    dispatch(fetchQuizzes());
  }, [dispatch]);

  return (
    <div className="container">
      {status === "loading" && <p className="text-muted">Loading quizzes...</p>}

      {status === "succeeded" && quizzes.length === 0 && (
        <p className="text-muted">No quizzes available yet. Check back later!</p>
      )}

      <div className="row g-3">
        {quizzes.map((quiz) => (
          <div className="col-md-4" key={quiz._id}>
            <div className="card h-100">
              <div className="card-body">
                <h5 className="card-title">{quiz.title}</h5>
                <p className="card-text text-muted small">{quiz.description}</p>
                <p className="text-muted small">{quiz.questions.length} questions</p>
                <Link to={`/dashboard/quiz/${quiz._id}`} className="btn btn-primary btn-sm">
                  Take Quiz
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
