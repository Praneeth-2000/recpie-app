import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_PATH = join(__dirname, '../data/recipes.db');

let db = null;

export const getDatabase = () => {
  if (!db) {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('Error opening database:', err.message);
      } else {
        console.log('📦 Connected to SQLite database');
      }
    });
    
    // Enable foreign keys
    db.run('PRAGMA foreign_keys = ON');
  }
  return db;
};

export const initDatabase = async () => {
  const db = getDatabase();
  
  return new Promise((resolve, reject) => {
    const schema = `
      CREATE TABLE IF NOT EXISTS recipes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        cuisine VARCHAR(255),
        title VARCHAR(500) NOT NULL,
        rating REAL,
        prep_time INTEGER,
        cook_time INTEGER,
        total_time INTEGER,
        description TEXT,
        nutrients TEXT, -- JSON string
        serves VARCHAR(100),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_recipes_rating ON recipes(rating);
      CREATE INDEX IF NOT EXISTS idx_recipes_cuisine ON recipes(cuisine);
      CREATE INDEX IF NOT EXISTS idx_recipes_total_time ON recipes(total_time);
      CREATE INDEX IF NOT EXISTS idx_recipes_title ON recipes(title);
    `;

    db.exec(schema, (err) => {
      if (err) {
        console.error('Error creating database schema:', err.message);
        reject(err);
      } else {
        console.log('✅ Database schema initialized');
        resolve();
      }
    });
  });
};

export const closeDatabase = () => {
  if (db) {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err.message);
      } else {
        console.log('Database connection closed');
      }
    });
    db = null;
  }
};

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\nReceived SIGINT. Graceful shutdown...');
  closeDatabase();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nReceived SIGTERM. Graceful shutdown...');
  closeDatabase();
  process.exit(0);
});