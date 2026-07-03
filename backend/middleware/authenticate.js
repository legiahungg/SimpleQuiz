const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Question = require("../models/Question");

// Verify JWT, attach user to req.user
exports.verifyUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({ message: "No token provided. Please login first." });
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({ message: "User not found. Invalid token." });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Token expired. Please login again." });
        }
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({ message: "Invalid token." });
        }
        return res.status(500).json({ message: error.message || "Server error" });
    }
};

// Must run AFTER verifyUser. Checks req.user.admin
exports.verifyAdmin = (req, res, next) => {
    if (req.user && req.user.admin === true) {
        return next();
    }
    return res.status(403).json({ message: "You are not authorized to perform this operation!" });
};

// Must run AFTER verifyUser. Checks ownership of a question
exports.verifyAuthor = async (req, res, next) => {
    try {
        const questionId = req.params.questionId || req.params.id;
        const question = await Question.findById(questionId);

        if (!question) {
            return res.status(404).json({ message: "Question not found" });
        }

        if (question.author.toString() === req.user._id.toString()) {
            req.question = question;
            return next();
        }

        return res.status(403).json({ message: "You are not the author of this question" });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid question ID format" });
        }
        return res.status(500).json({ message: error.message || "Server error" });
    }
};

// Centralized error handler
exports.errorHandler = (err, req, res, next) => {
    console.error("Error:", err.message);
    const status = err.status || 500;
    res.status(status).json({ message: err.message || "Server error" });
};
