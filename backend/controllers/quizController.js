const Quiz = require("../models/Quiz");

// GET /api/quizzes
exports.getQuizzes = async (req, res) => {
    try {
        const quizzes = await Quiz.find().populate("questions").sort({ createdAt: -1 });
        res.status(200).json(quizzes);
    } catch (error) {
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// GET /api/quizzes/:quizId
exports.getQuizById = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.quizId).populate("questions");
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }
        res.status(200).json(quiz);
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({ message: "Invalid quiz ID format" });
        }
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// POST /api/quizzes  (Admin only)
exports.createQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.create(req.body);
        res.status(201).json(quiz);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: "Validation error", details: error.message });
        }
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// PUT /api/quizzes/:quizId  (Admin only)
exports.updateQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findByIdAndUpdate(req.params.quizId, req.body, {
            new: true,
            runValidators: true,
        }).populate("questions");
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }
        res.status(200).json(quiz);
    } catch (error) {
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// DELETE /api/quizzes/:quizId  (Admin only)
exports.deleteQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findByIdAndDelete(req.params.quizId);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }
        res.status(200).json({ message: "Quiz deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// POST /api/quizzes/:quizId/questions  (Admin only) - add an existing question to a quiz
exports.addQuestionToQuiz = async (req, res) => {
    try {
        const { questionId } = req.body;
        const quiz = await Quiz.findById(req.params.quizId);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }
        if (!quiz.questions.map(String).includes(questionId)) {
            quiz.questions.push(questionId);
            await quiz.save();
        }
        const updated = await Quiz.findById(req.params.quizId).populate("questions");
        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ message: error.message || "Server error" });
    }
};

// DELETE /api/quizzes/:quizId/questions/:questionId  (Admin only)
exports.removeQuestionFromQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.quizId);
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }
        quiz.questions = quiz.questions.filter(
            (q) => q.toString() !== req.params.questionId
        );
        await quiz.save();
        res.status(200).json({ message: "Question removed from quiz" });
    } catch (error) {
        res.status(500).json({ message: error.message || "Server error" });
    }
};
