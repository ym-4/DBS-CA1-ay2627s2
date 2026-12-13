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
                return res.status(400).json({ success: false, message: "Review ID must be a whole number." });
            }

            return res.status(500).json({ success: false, message: "Server error." });
        });
}

// create comment
module.exports.createComment = function (req, res) {
    const member_id = req.user.id;
    const review_id = req.body.reviewId || null;
    const parent_comment_id = req.body.parentCommentId || null;
    const comment_text = req.body.commentText || null;

    return commentModel
        .createComment(member_id, review_id, parent_comment_id, comment_text)
        .then(function () {
            return res.status(201).json({ success: true, message: "Comment posted successfully." });
        })
        .catch(function (error) {
            console.error(error);

            if (error.code === "P0001") {
                return res.status(400).json({ success: false, message: error.message });
            }

            if (error.code === "22P02") {
                return res.status(400).json({ success: false, message: "Review ID and comment ID must be whole numbers." });
            }

            return res.status(500).json({ success: false, message: "Server error." });
        });
}

// delete comment
module.exports.deleteComment = function (req, res) {
    const member_id = req.user.id;
    const comment_id = req.body.commentId || null;

    return commentModel
        .deleteComment(member_id, comment_id)
        .then(function () {
            return res.json({ success: true, message: "Comment deleted successfully." });
        })
        .catch(function (error) {
            console.error(error);

            if (error.code === "P0001") {
                return res.status(400).json({ success: false, message: error.message });
            }
            
            if (error.code === "22P02") {
                return res.status(400).json({ success: false, message: "Comment ID must be a whole number." });
            }

            return res.status(500).json({ success: false, message: "Server error." });
        });
}