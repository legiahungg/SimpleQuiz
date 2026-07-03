import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchQuizzes } from "../redux/slices/quizSlice";

export default function AdminDashboard() {
  const dispatch = useDispatch();
  const { list: quizzes } = useSelector((state) => state.quizzes);
  const { list: questions } = useSelector((state) => state.questions);

  useEffect(() => {
    dispatch(fetchQuizzes());
  }, [dispatch]);

  return (
    <div className="container">
      <div className="row g-3">
        <div className="col-md-4">
          <div className="card text-center p-3">
            <h2>{quizzes.length}</h2>
            <p className="text-muted mb-0">Total Quizzes</p>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card text-center p-3">
            <h2>{questions.length}</h2>
            <p className="text-muted mb-0">Total Questions</p>
          </div>
        </div>
      </div>
    </div>
  );
}
