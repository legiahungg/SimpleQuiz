import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchQuizById, fetchQuizzes, clearCurrentQuiz } from "../redux/slices/quizSlice";

export default function Quiz() {
  const { quizId } = useParams();
  const dispatch = useDispatch();
  const { current: quiz, list: quizzes, status } = useSelector((state) => state.quizzes);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Support both /dashboard/quiz (first quiz auto-loaded) and /dashboard/quiz/:quizId
  useEffect(() => {
    if (quizId) {
      dispatch(fetchQuizById(quizId));
    } else {
      dispatch(fetchQuizzes());
    }
    return () => dispatch(clearCurrentQuiz());
  }, [dispatch, quizId]);

  useEffect(() => {
    if (!quizId && quizzes.length > 0 && !quiz) {
      dispatch(fetchQuizById(quizzes[0]._id));
    }
  }, [quizId, quizzes, quiz, dispatch]);

  const resetQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setCompleted(false);
  };

  if (status === "loading" || !quiz) {
    return <p className="text-muted">Loading quiz...</p>;
  }

  if (!quiz.questions || quiz.questions.length === 0) {
    return <p className="text-muted">This quiz has no questions yet.</p>;
  }

  const currentQuestion = quiz.questions[currentIndex];

  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;

    if (selectedOption === currentQuestion.correctAnswerIndex) {
      setScore((s) => s + 1);
    }

    if (currentIndex + 1 < quiz.questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setCompleted(true);
    }
  };

  if (completed) {
    return (
      <div className="text-center">
        <h2>Quiz Completed</h2>
        <p>Your score: {score}</p>
        <button className="btn btn-primary" onClick={resetQuiz}>
          Restart Quiz
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-center mb-4">Quiz</h2>
      <div className="mx-auto" style={{ maxWidth: "500px" }}>
        <h5>{currentQuestion.text}</h5>

        <div className="mb-3">
          {currentQuestion.options.map((opt, idx) => (
            <div className="form-check" key={idx}>
              <input
                className="form-check-input"
                type="radio"
                name="option"
                id={`opt-${idx}`}
                checked={selectedOption === idx}
                onChange={() => setSelectedOption(idx)}
              />
              <label className="form-check-label" htmlFor={`opt-${idx}`}>
                {opt}
              </label>
            </div>
          ))}
        </div>

        <button
          className="btn btn-primary"
          onClick={handleSubmitAnswer}
          disabled={selectedOption === null}
        >
          Submit Answer
        </button>
      </div>
    </div>
  );
}
