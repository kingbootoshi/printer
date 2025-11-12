import Database from 'better-sqlite3';
import path from 'path';
import type { DbMessage } from './types';

const dbPath = path.join(process.cwd(), 'printer.db');
const db = new Database(dbPath);

export function initDb(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('Database initialized');
}

export function addMessage(role: string, content: string): void {
  const stmt = db.prepare('INSERT INTO messages (role, content) VALUES (?, ?)');
  stmt.run(role, content);
}

export function getAllMessages(): DbMessage[] {
  const stmt = db.prepare('SELECT role, content FROM messages ORDER BY id ASC');
  return stmt.all() as DbMessage[];
}

export function clearMessages(): void {
  db.exec('DELETE FROM messages');
}

