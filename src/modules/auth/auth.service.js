const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../../config/db');
const AppError = require('../../utils/AppError');

const SALT_ROUNDS = 10;

/**
 * Register a new user.
 * The first registered user is automatically assigned the 'admin' role.
 */
const register = async ({ name, email, password }) => {
  // Check if email already exists
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    throw new AppError('Email already in use', 409);
  }

  // Hash the password
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Check if this is the first user → make them admin
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get();
  const role = userCount.count === 0 ? 'admin' : 'viewer';

  const result = db
    .prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)')
    .run(name, email, hashedPassword, role);

  // Return user without password
  const user = db
    .prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?')
    .get(result.lastInsertRowid);

  return user;
};

/**
 * Authenticate a user and return JWT.
 */
const login = async ({ email, password }) => {
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  if (user.status !== 'active') {
    throw new AppError('Account is inactive. Contact an administrator.', 403);
  }

  // Sign JWT
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  // Return token and user (without password)
  const { password: _, ...userWithoutPassword } = user;
  return { token, user: userWithoutPassword };
};

/**
 * Get current user profile from decoded token data.
 */
const getProfile = (userId) => {
  const user = db
    .prepare('SELECT id, name, email, role, status, created_at FROM users WHERE id = ?')
    .get(userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

module.exports = { register, login, getProfile };
