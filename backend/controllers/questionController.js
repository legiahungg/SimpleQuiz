const Question = require("../models/Question");

// GET /api/questions
exports.getQuestions = async (req, res) => {
    try {
        const questions = await Question.find().populate("author", "username").sort({ createdAt: -1 });
        res.status(200).json(questions);
    } catch (error) {
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// GET /api/questions/:questionId
exports.getQuestionById = async (req, res) => {
    try {
        const question = await Question.findById(req.params.questionId).populate("author", "username");
        if (!question) {
            return res.status(404).json({ message: "Question not found" });
        }
        res.status(200).json(question);
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid question ID format" });
        }
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// POST /api/questions  (any logged-in user becomes the author)
exports.createQuestion = async (req, res) => {
    try {
        const question = await Question.create({
            ...req.body,
            author: req.user._id,
        });
        res.status(201).json(question);
    } catch (error) {
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ message: "Validation error", details: messages.join("; ") });
        }
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// PUT /api/questions/:questionId  (author only, enforced by verifyAuthor middleware)
exports.updateQuestion = async (req, res) => {
    try {
        const { author, ...updateData } = req.body; // never allow author to be overwritten
        const question = await Question.findByIdAndUpdate(
            req.params.questionId,
            updateData,
            { new: true, runValidators: true }
        );
        if (!question) {
            return res.status(404).json({ message: "Question not found" });
        }
        res.status(200).json(question);
    } catch (error) {
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map(e => e.message);
            return res.status(400).json({ message: "Validation error", details: messages.join("; ") });
        }
        // Handle custom validation errors from pre-hooks
        if (error.message.includes("correctAnswerIndex")) {
            return res.status(400).json({ message: "Validation error", details: error.message });
        }
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// DELETE /api/questions/:questionId  (author only)
exports.deleteQuestion = async (req, res) => {
    try {
        const question = await Question.findByIdAndDelete(req.params.questionId);
        if (!question) {
            return res.status(404).json({ message: "Question not found" });
        }
        res.status(200).json({ message: "Question deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message || "Server error" });
    }
};
