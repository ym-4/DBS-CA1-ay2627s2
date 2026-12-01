const { query } = require("../config/database");

const getSaleOrderSummary = async (
  startDate,
  endDate,
  gender,
  productCategory,
  ageGroup,
  status,
  sortBy,
  groupBy
) => {

  const result = await query(
    `SELECT * FROM get_sale_order_summary($1, $2, $3, $4, $5, $6, $7, $8)`,
    [startDate, endDate, gender, productCategory, ageGroup, status, sortBy, groupBy]
  );
  return result.rows;
};

module.exports = { getSaleOrderSummary };