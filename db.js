/**
 * SQLite connection (sqlite3).
 * Uses a local file database and auto-initializes schema if needed.
 */
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Create database file in the project directory
const dbPath = path.join(__dirname, 'vehicle_parking.db');
const db = new sqlite3.Database(dbPath);

// Promisify for async/await
const util = require('util');
db.runAsync = util.promisify(db.run.bind(db));
db.getAsync = util.promisify(db.get.bind(db));
db.allAsync = util.promisify(db.all.bind(db));

const schemaPath = path.join(__dirname, 'database', 'schema_sqlite.sql');
const schemaSql = fs.existsSync(schemaPath) ? fs.readFileSync(schemaPath, 'utf8') : null;

function initializeDatabase() {
  if (!schemaSql) {
    return Promise.reject(new Error('SQLite schema file not found: database/schema_sqlite.sql'));
  }

  return new Promise((resolve, reject) => {
    db.get(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='slots'",
      (err, row) => {
        if (err) return reject(err);
        if (row) return resolve(false); // already initialized

        db.exec(schemaSql, (execErr) => {
          if (execErr) return reject(execErr);
          resolve(true);
        });
      }
    );
  });
}

db.initializePromise = initializeDatabase();

module.exports = db;
