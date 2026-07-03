const express = require("express");
const router = express.Router();
const quizController = require("../controllers/quizController");
const { verifyUser, verifyAdmin } = require("../middleware/authenticate");

router.get("/", quizController.getQuizzes);
router.get("/:quizId", quizController.getQuizById);

router.post("/", verifyUser, verifyAdmin, quizController.createQuiz);
router.put("/:quizId", verifyUser, verifyAdmin, quizController.updateQuiz);
router.delete("/:quizId", verifyUser, verifyAdmin, quizController.deleteQuiz);

router.post("/:quizId/questions", verifyUser, verifyAdmin, quizController.addQuestionToQuiz);
router.delete("/:quizId/questions/:questionId", verifyUser, verifyAdmin, quizController.removeQuestionFromQuiz);

module.exports = router;
