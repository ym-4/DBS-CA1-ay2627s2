const { query } = require("../config/database");

// get all reviews 
module.exports.getAllReviews = function getAllReviews(member_id) {
    return query('SELECT * FROM get_reviews($1)', [member_id])
    .then(function (result) {
        return result.rows;
    });
};

// create review
module.exports.createReview = function createReview(member_id, product_id, rating, text) {
    return query('CALL create_review($1, $2, $3, $4)', [member_id, product_id, rating, text]);
};

// delete review 
module.exports.deleteReview = function deleteReview(member_id, review_id) {
    return query("CALL delete_review($1, $2)", [member_id, review_id]);
};

// to do: update_review
