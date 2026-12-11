const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const { verifyToken } = require("../middleware/auth");

router.get("/retrieve/all", verifyToken, reviewController.getAllReviews);
router.post("/create", verifyToken, reviewController.createReview);
router.delete("/delete", verifyToken, reviewController.deleteReview);
// router.update("update", verifyToken, reviewController.updateReview);

module.exports = router;