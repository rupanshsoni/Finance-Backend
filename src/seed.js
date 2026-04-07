/**
 * Database Seed Script
 * Populates the database with sample users and financial records.
 * 
 * Usage: node src/seed.js
 * 
 * Creates:
 *   - 3 users (admin, analyst, viewer)
 *   - 20 financial records across various categories
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./config/db');

const SALT_ROUNDS = 10;

async function seed() {
  console.log('Seeding database...\n');

  // ─── Clear existing data ──────────────────────────────────
  db.prepare('DELETE FROM financial_records').run();
  db.prepare('DELETE FROM users').run();
  db.prepare("DELETE FROM sqlite_sequence WHERE name='users'").run();
  db.prepare("DELETE FROM sqlite_sequence WHERE name='financial_records'").run();

  // ─── Seed Users ───────────────────────────────────────────
  const adminPass = await bcrypt.hash('admin123', SALT_ROUNDS);
  const analystPass = await bcrypt.hash('analyst123', SALT_ROUNDS);
  const viewerPass = await bcrypt.hash('viewer123', SALT_ROUNDS);

  db.prepare(
    "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)"
  ).run('Admin User', 'admin@example.com', adminPass, 'admin', 'active');

  db.prepare(
    "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)"
  ).run('Analyst User', 'analyst@example.com', analystPass, 'analyst', 'active');

  db.prepare(
    "INSERT INTO users (name, email, password, role, status) VALUES (?, ?, ?, ?, ?)"
  ).run('Viewer User', 'viewer@example.com', viewerPass, 'viewer', 'active');

  console.log('Users created:');
  console.log('  admin@example.com    / admin123    (role: admin)');
  console.log('  analyst@example.com  / analyst123  (role: analyst)');
  console.log('  viewer@example.com   / viewer123   (role: viewer)');

  // ─── Seed Financial Records ───────────────────────────────
  const records = [
    // January 2024
    { amount: 5000, type: 'income', category: 'salary', date: '2024-01-15', notes: 'January salary' },
    { amount: 1200, type: 'expense', category: 'rent', date: '2024-01-01', notes: 'Office rent January' },
    { amount: 200, type: 'expense', category: 'utilities', date: '2024-01-05', notes: 'Electricity bill' },
    { amount: 800, type: 'income', category: 'freelance', date: '2024-01-20', notes: 'Logo design project' },

    // February 2024
    { amount: 5000, type: 'income', category: 'salary', date: '2024-02-15', notes: 'February salary' },
    { amount: 1200, type: 'expense', category: 'rent', date: '2024-02-01', notes: 'Office rent February' },
    { amount: 150, type: 'expense', category: 'food', date: '2024-02-10', notes: 'Team lunch' },
    { amount: 2000, type: 'income', category: 'freelance', date: '2024-02-18', notes: 'Web development gig' },

    // March 2024
    { amount: 5500, type: 'income', category: 'salary', date: '2024-03-15', notes: 'March salary with raise' },
    { amount: 1200, type: 'expense', category: 'rent', date: '2024-03-01', notes: 'Office rent March' },
    { amount: 500, type: 'expense', category: 'transport', date: '2024-03-05', notes: 'Business travel' },
    { amount: 3000, type: 'income', category: 'investment', date: '2024-03-10', notes: 'Quarterly dividend' },

    // April 2024
    { amount: 5500, type: 'income', category: 'salary', date: '2024-04-15', notes: 'April salary' },
    { amount: 1200, type: 'expense', category: 'rent', date: '2024-04-01', notes: 'Office rent April' },
    { amount: 300, type: 'expense', category: 'software', date: '2024-04-08', notes: 'Annual license renewal' },
    { amount: 100, type: 'expense', category: 'food', date: '2024-04-12', notes: 'Client dinner' },

    // May 2024
    { amount: 5500, type: 'income', category: 'salary', date: '2024-05-15', notes: 'May salary' },
    { amount: 1200, type: 'expense', category: 'rent', date: '2024-05-01', notes: 'Office rent May' },
    { amount: 4000, type: 'income', category: 'bonus', date: '2024-05-20', notes: 'Performance bonus Q1' },
    { amount: 250, type: 'expense', category: 'utilities', date: '2024-05-06', notes: 'Internet + phone bill' },
  ];

  const insertStmt = db.prepare(
    `INSERT INTO financial_records (amount, type, category, date, notes, created_by)
     VALUES (?, ?, ?, ?, ?, 1)`
  );

  const insertMany = db.transaction((records) => {
    for (const rec of records) {
      insertStmt.run(rec.amount, rec.type, rec.category, rec.date, rec.notes);
    }
  });

  insertMany(records);

  console.log(`\nFinancial records created: ${records.length}`);
  console.log('  Categories: salary, rent, utilities, freelance, food, transport, investment, software, bonus');
  console.log('  Period: January - May 2024');

  // ─── Summary ──────────────────────────────────────────────
  const summary = db.prepare(`
    SELECT
      COUNT(*) AS total_records,
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS total_income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS total_expense
    FROM financial_records WHERE is_deleted = 0
  `).get();

  console.log(`\nDatabase Summary:`);
  console.log(`  Total records: ${summary.total_records}`);
  console.log(`  Total income:  $${summary.total_income}`);
  console.log(`  Total expense: $${summary.total_expense}`);
  console.log(`  Net balance:   $${summary.total_income - summary.total_expense}`);

  console.log('\nSeed complete!\n');
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
