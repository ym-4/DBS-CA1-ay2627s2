const reviewModel = require("../models/reviewModel");

module.exports.getAllReviews = function (req, res) {
    // get all reviews
    return reviewModel
        .getAllReviews(req.user.id)
        .then(function (reviews) {
            return res.json({ success: true, reviews: reviews });
        })
        .catch(function (error) {
            console.error(error);
        
            if (error.code === "P0001") {
                return res.status(400).json({ success: false, message: error.message });
            }
            return res.status(500).json({ success: false, message: "Server error." });
        });
}