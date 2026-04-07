const db = require('../../config/db');

/**
 * Get overall summary: total income, total expense, net balance.
 */
const getSummary = () => {
  const result = db
    .prepare(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END), 0) AS total_income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expense,
         COALESCE(SUM(CASE WHEN type = 'income'  THEN amount ELSE -amount END), 0) AS net_balance,
         COUNT(*) AS total_records
       FROM financial_records
       WHERE is_deleted = 0`
    )
    .get();

  return result;
};

/**
 * Get category-wise totals grouped by type.
 */
const getByCategory = () => {
  const rows = db
    .prepare(
      `SELECT
         category,
         type,
         SUM(amount) AS total,
         COUNT(*)    AS count
       FROM financial_records
       WHERE is_deleted = 0
       GROUP BY category, type
       ORDER BY total DESC`
    )
    .all();

  return rows;
};

/**
 * Get monthly trends for a given year (defaults to current year).
 */
const getTrends = (year) => {
  const targetYear = year || new Date().getFullYear().toString();

  const rows = db
    .prepare(
      `SELECT
         strftime('%Y-%m', date) AS period,
         SUM(CASE WHEN type = 'income'  THEN amount ELSE 0 END) AS total_income,
         SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expense,
         SUM(CASE WHEN type = 'income'  THEN amount ELSE -amount END) AS net,
         COUNT(*) AS record_count
       FROM financial_records
       WHERE is_deleted = 0
         AND strftime('%Y', date) = ?
       GROUP BY period
       ORDER BY period ASC`
    )
    .all(targetYear);

  return { year: targetYear, trends: rows };
};

/**
 * Get recent N transactions.
 */
const getRecent = (limitParam) => {
  const limit = Math.min(50, Math.max(1, parseInt(limitParam, 10) || 10));

  const rows = db
    .prepare(
      `SELECT * FROM financial_records
       WHERE is_deleted = 0
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(limit);

  return rows;
};

module.exports = { getSummary, getByCategory, getTrends, getRecent };
