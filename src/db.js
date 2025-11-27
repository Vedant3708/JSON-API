const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = process.env.DB_PATH || './users.db';
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      "name" TEXT NOT NULL,
      age INTEGER NOT NULL,
      address TEXT,
      additional_info TEXT
    )
  `);
});

db.on('error', (err) => {
  console.error('Database error:', err);
});

module.exports = db;
