const commentModel = require("../models/commentModel");

// get all comments for a review
module.exports.getComments = function (req, res) {
    const review_id = req.params.reviewId;

    return commentModel
        .getComments(review_id)
        .then(function (comments) {
            return res.json({ success: true, comments: comments });
        })
        .catch(function (error) {
            console.error(error);

            if (error.code === "P0001") {
                return res.status(400).json({ success: false, message: error.message });
            }

            if (error.code === "22P02") {
                return res.status(400).json({ success: false, message: "Review Id must be a whole number." });
            }

            return res.status(500).json({ success: false, message: "Server error." });
        });
}