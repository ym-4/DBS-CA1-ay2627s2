const reviewModel = require("../models/reviewModel");

// get all reviews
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

// create review
module.exports.createReview = function (req, res) {
    const member_id = req.user.id;
    const product_id = req.body.productId || null;
    const rating = req.body.rating || null;
    const review_text = req.body.reviewText || null;

    return reviewModel
        .createReview(member_id, product_id, rating, review_text)
        .then(function () {
            return res.status(201).json({ success: true, message: "Review created successfully." });
        })
        .catch(function (error) {
            console.error(error);
    
            if (error.code === "P0001") {
                return res.status(400).json({ success: false, message: error.message });
            }
            
            if (error.code === "22P02") {
                return res.status(400).json({ success: false, message: "Product ID and rating must be integers." });
            }
            return res.status(500).json({ success: false, message: "Server error." });
        });
}

// delete review 
module.exports.deleteReview = function (req, res) {
    const member_id = req.user.id;
    const review_id = req.body.reviewId || null;

    return reviewModel
        .deleteReview(member_id, review_id)
        .then(function () {
            return res.json({ success: true, message: `Review ${review_id} deleted successfully.` });
        })
        .catch(function (error) {
            console.error(error);

            if (error.code === "P0001") {
                return res.status(400).json({ success: false, message: error.message });
            }
         
            if (error.code === "22P02") {
                return res.status(400).json({ success: false, message: "Review ID must be an integer." });
            }
            return res.status(500).json({ success: false, message: "Server error." });
        });
}

// update review
module.exports.updateReview = function (req, res) {
    const member_id = req.user.id;
    const review_id = req.body.reviewId || null;
    const rating = req.body.rating || null;
    const review_text = req.body.reviewText || null;

    return reviewModel
        .updateReview(member_id, review_id, rating, review_text)
        .then(function () {
            return res.json({ success: true, message: `Review ${review_id} updated successfully.` });
        })
        .catch(function (error) {
            console.error(error);
            // db error
            if (error.code === "P0001") {
                return res.status(400).json({ success: false, message: error.message });
            }
            // value is not a whole number
            if (error.code === "22P02") {
                return res.status(400).json({ success: false, message: "Review ID and rating must be whole numbers." });
            }
            return res.status(500).json({ success: false, message: "Server error." });
        });
}