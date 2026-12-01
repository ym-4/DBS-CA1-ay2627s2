const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { verifyToken } = require("../middleware/auth");

router.get("/retrieve/all", verifyToken, reviewController.getAllReviews);

module.exports = router;