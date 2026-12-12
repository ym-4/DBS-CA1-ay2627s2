const { query } = require("../config/database");

// get all comments for a review
module.exports.getComments = function getComments(review_id) {
    const sql = 'SELECT * FROM get_comments($1)';
    return query(sql, [review_id]).then(function (result) {
        return result.rows;
    });
};