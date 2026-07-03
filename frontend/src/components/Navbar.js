import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/slices/authSlice";

export default function Navbar() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  if (!user) return null;

  const isAdmin = user.admin;
  const basePath = isAdmin ? "/admin" : "/dashboard";

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2">{isAdmin ? "Admin Dashboard" : "Dashboard"}</h1>
        <span className="text-muted">Welcome, {user.username}</span>
      </div>

      <nav className="bg-light rounded px-3 py-2 mb-4">
        <Link to={basePath} className="text-dark text-decoration-none me-4">
          Home
        </Link>
        {isAdmin ? (
          <>
            <Link to="/admin/quizzes" className="text-dark text-decoration-none me-4">
              Manage Quizzes
            </Link>
            <Link to="/admin/questions" className="text-dark text-decoration-none me-4">
              Manage Questions
            </Link>
            <Link to="/admin/articles" className="text-muted text-decoration-none me-4">
              Manage Articles
            </Link>
          </>
        ) : (
          <>
            <Link to="/dashboard/quiz" className="text-dark text-decoration-none me-4">
              Quiz
            </Link>
            <Link to="/dashboard/article" className="text-muted text-decoration-none me-4">
              Article
            </Link>
          </>
        )}
        <button
          onClick={handleLogout}
          className="btn btn-link text-dark text-decoration-none p-0"
          style={{ verticalAlign: "baseline" }}
        >
          Logout
        </button>
      </nav>
    </div>
  );
}
