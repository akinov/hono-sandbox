import { Database } from 'bun:sqlite';
import { initializeDatabase } from './schema';

const dbPath = process.env.DATABASE_PATH || './database.sqlite';

export const db = new Database(dbPath);

// WALモードを有効化（パフォーマンス向上）
db.run('PRAGMA journal_mode = WAL');

// データベースの初期化
initializeDatabase(db);

console.log(`✅ データベースに接続しました: ${dbPath}`);

// プロセス終了時にデータベースを閉じる
process.on('exit', () => {
  db.close();
});

process.on('SIGINT', () => {
  db.close();
  process.exit(0);
});

export default db;

