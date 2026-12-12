const express = require("express");
const router = express.Router();
const commentController = require("../controllers/commentController");
const { verifyToken } = require("../middleware/auth");

router.get("/retrieve/:reviewId", verifyToken, commentController.getComments);

module.exports = router;