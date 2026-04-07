const db = require('../../config/db');
const AppError = require('../../utils/AppError');

/**
 * Create a new financial record.
 */
const createRecord = (data, userId) => {
  const { amount, type, category, date, notes } = data;

  const result = db
    .prepare(
      `INSERT INTO financial_records (amount, type, category, date, notes, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(amount, type, category, date, notes || null, userId);

  return db
    .prepare('SELECT * FROM financial_records WHERE id = ?')
    .get(result.lastInsertRowid);
};

/**
 * List financial records with filtering and pagination.
 */
const listRecords = ({ type, category, from, to, page = 1, limit = 10, search }) => {
  page = Math.max(1, parseInt(page, 10) || 1);
  limit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (page - 1) * limit;

  let whereClause = 'WHERE is_deleted = 0';
  const params = [];

  if (type) {
    whereClause += ' AND type = ?';
    params.push(type);
  }
  if (category) {
    whereClause += ' AND category = ?';
    params.push(category);
  }
  if (from) {
    whereClause += ' AND date >= ?';
    params.push(from);
  }
  if (to) {
    whereClause += ' AND date <= ?';
    params.push(to);
  }
  if (search) {
    whereClause += ' AND (category LIKE ? OR notes LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm);
  }

  // Get total count
  const countRow = db
    .prepare(`SELECT COUNT(*) AS count FROM financial_records ${whereClause}`)
    .get(...params);
  const total = countRow.count;

  // Get paginated data
  const records = db
    .prepare(
      `SELECT * FROM financial_records ${whereClause}
       ORDER BY date DESC, created_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  return {
    records,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single record by ID.
 */
const getRecordById = (id) => {
  const record = db
    .prepare('SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0')
    .get(id);

  if (!record) {
    throw new AppError('Record not found', 404);
  }

  return record;
};

/**
 * Update a financial record.
 * Only updates fields that are explicitly provided in data.
 */
const updateRecord = (id, data) => {
  const existing = db
    .prepare('SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0')
    .get(id);

  if (!existing) {
    throw new AppError('Record not found', 404);
  }

  // Build dynamic SET clause from provided fields
  const setClauses = [];
  const values = [];

  if (data.amount !== undefined) {
    setClauses.push('amount = ?');
    values.push(data.amount);
  }
  if (data.type !== undefined) {
    setClauses.push('type = ?');
    values.push(data.type);
  }
  if (data.category !== undefined) {
    setClauses.push('category = ?');
    values.push(data.category);
  }
  if (data.date !== undefined) {
    setClauses.push('date = ?');
    values.push(data.date);
  }
  if (data.notes !== undefined) {
    setClauses.push('notes = ?');
    values.push(data.notes);
  }

  // Always update the updated_at timestamp
  setClauses.push("updated_at = datetime('now')");

  const sql = `UPDATE financial_records SET ${setClauses.join(', ')} WHERE id = ?`;
  values.push(id);

  db.prepare(sql).run(...values);

  return db.prepare('SELECT * FROM financial_records WHERE id = ?').get(id);
};

/**
 * Soft delete a financial record.
 */
const deleteRecord = (id) => {
  const existing = db
    .prepare('SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0')
    .get(id);

  if (!existing) {
    throw new AppError('Record not found', 404);
  }

  db.prepare(
    `UPDATE financial_records SET is_deleted = 1, updated_at = datetime('now') WHERE id = ?`
  ).run(id);

  return { message: 'Record deleted successfully' };
};

module.exports = { createRecord, listRecords, getRecordById, updateRecord, deleteRecord };
