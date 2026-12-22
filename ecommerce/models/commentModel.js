const { query } = require("../config/database");

// get all comments for a review
module.exports.getComments = function getComments(review_id) {
    const sql = 'SELECT * FROM get_comments($1)';
    
    return query(sql, [review_id]).then(function (result) {
        return result.rows;
    });
};

// create comment 
module.exports.createComment = function createComment(member_id, review_id, parent_comment_id, text) {
    return query('CALL create_comment($1, $2, $3, $4)', [member_id, review_id, parent_comment_id,  text]);
};

// delete comment 
module.exports.deleteComment = function deleteComment(member_id, comment_id) {
    return query('CALL delete_comment($1, $2)', [member_id, comment_id]);
};