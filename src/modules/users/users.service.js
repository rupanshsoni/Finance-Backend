const db = require('../../config/db');
const AppError = require('../../utils/AppError');

/**
 * List all users (admin only).
 */
const listUsers = () => {
  const users = db
    .prepare('SELECT id, name, email, role, status, created_at FROM users ORDER BY created_at DESC')
    .all();
  return users;
};

/**
 * Get a single user by ID.
 */
const getUserById = (id) => {
  const user = db
    .prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?')
    .get(id);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

/**
 * Update a user's role.
 */
const updateRole = (id, role, requesterId) => {
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Prevent admin from changing their own role
  if (Number(id) === requesterId) {
    throw new AppError('You cannot change your own role', 400);
  }

  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);

  return db
    .prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?')
    .get(id);
};

/**
 * Update a user's status (activate/deactivate).
 */
const updateStatus = (id, status, requesterId) => {
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Prevent admin from deactivating themselves
  if (Number(id) === requesterId && status === 'inactive') {
    throw new AppError('You cannot deactivate your own account', 400);
  }

  db.prepare('UPDATE users SET status = ? WHERE id = ?').run(status, id);

  return db
    .prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?')
    .get(id);
};

/**
 * Delete a user (hard delete, admin only).
 */
const deleteUser = (id, requesterId) => {
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (Number(id) === requesterId) {
    throw new AppError('You cannot delete your own account', 400);
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  return { message: 'User deleted successfully' };
};

module.exports = { listUsers, getUserById, updateRole, updateStatus, deleteUser };
