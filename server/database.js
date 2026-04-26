// ============================================================
// database.js — SQLite Database Setup
// ============================================================
// What this file does:
//   1. Opens (or creates) a SQLite database file called models.db
//   2. Creates the models table if it doesn't exist yet
//   3. Exports the db connection so other files can use it
//
// SQLite = a database that lives in a single file on disk.
// No separate database server needed — perfect for this project.
// ============================================================

const Database = require('better-sqlite3')
const path     = require('path')

// This opens models.db in the server/ folder.
// If the file doesn't exist, SQLite creates it automatically.
const db = new Database(path.join(__dirname, 'models.db'))

// Enable WAL mode — makes reads and writes faster and safer
// (WAL = Write-Ahead Logging, a SQLite performance setting)
db.pragma('journal_mode = WAL')

// ------------------------------------------------------------
// CREATE TABLE
// This SQL runs once when the server starts.
// IF NOT EXISTS means it won't error if the table already exists.
//
// Schema breakdown:
//   id         — auto-incremented primary key (SQLite does this automatically)
//   name       — display name shown in the UI e.g. "Damaged Helmet"
//   filename   — actual file on disk e.g. "1710000000000-helmet.glb"
//   category   — for filtering e.g. "armor", "furniture", "vehicle"
//   tags       — comma-separated e.g. "metal,wearable,scifi"
//   uploadedAt — ISO timestamp string e.g. "2026-04-25T10:30:00.000Z"
// ------------------------------------------------------------
db.exec(`
  CREATE TABLE IF NOT EXISTS models (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    filename   TEXT    NOT NULL,
    category   TEXT    DEFAULT 'uncategorized',
    tags       TEXT    DEFAULT '',
    uploadedAt TEXT    NOT NULL
  )
`)

console.log('✓ Database connected — models.db ready')

module.exports = db
