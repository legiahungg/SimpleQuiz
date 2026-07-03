const express = require("express");
const router = express.Router();
const questionController = require("../controllers/questionController");
const { verifyUser, verifyAuthor } = require("../middleware/authenticate");

router.get("/", questionController.getQuestions);
router.get("/:questionId", questionController.getQuestionById);

router.post("/", verifyUser, questionController.createQuestion);

router.put("/:questionId", verifyUser, verifyAuthor, questionController.updateQuestion);
router.delete("/:questionId", verifyUser, verifyAuthor, questionController.deleteQuestion);

module.exports = router;
