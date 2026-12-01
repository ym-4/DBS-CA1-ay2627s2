const { query } = require("../config/database");

// get all reviews 
module.exports.getAllReviews = function getAllReviews(member_id) {
    const sql = 'SELECT * FROM get_reviews($1::integer)';
    return query(sql, [member_id]).then(function (result) {
        return result.rows;
    });
};

// create review
module.exports.createReviews = function createReviews(member_id, product_id, rating, text) {
    return query('CALL create_review($1, $2, $3, $4)', [member_id, product_id, rating, text])
        .then(function (result) {
            console.log('Review created successfully');
        })
        .catch(function (error) {
            if (error.code === SQL_ERROR_CODE.UNIQUE_VIOLATION) {
                throw new UNIQUE_VIOLATION_ERROR(`Review for ${product_id} already exists! Cannot create duplicate.`);
            } 
            if (error.code === SQL_ERROR_CODE.RAISE_EXCEPTION) {
                throw new RAISE_EXCEPTION(error.message);
            }
            throw error;
        });
};

// to do: update_review, delete_review
