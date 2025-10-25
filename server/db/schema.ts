import { Database } from 'bun:sqlite';

export interface Post {
  id: number;
  title: string;
  content: string;
  category: string;
  tags: string; // カンマ区切り
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: number;
  post_id: number;
  author: string;
  content: string;
  created_at: string;
}

export function initializeDatabase(db: Database) {
  // 記事テーブル
  db.exec(`
    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      tags TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // コメントテーブル
  db.exec(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      author TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    )
  `);

  // インデックスの作成
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category);
    CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
  `);

  // サンプルデータの挿入（テーブルが空の場合のみ）
  const postCount = db.query('SELECT COUNT(*) as count FROM posts').get() as { count: number };

  if (postCount.count === 0) {
    const insertPost = db.query(`
      INSERT INTO posts (title, content, category, tags)
      VALUES (?, ?, ?, ?)
    `);

    insertPost.run(
      'Honoの紹介',
      'Honoは超高速なWebフレームワークです。Cloudflare Workers、Deno、Bunなど様々なランタイムで動作します。',
      'technology',
      'hono,web,framework'
    );

    insertPost.run(
      'TypeScriptの型安全性',
      'TypeScriptを使うことで、開発時に型エラーを検出でき、より安全なコードを書くことができます。',
      'technology',
      'typescript,programming'
    );

    insertPost.run(
      'Bunの高速性',
      'BunはJavaScriptランタイムとして非常に高速で、npmパッケージのインストールも爆速です。',
      'tools',
      'bun,runtime,javascript'
    );

    console.log('✅ サンプルデータを挿入しました');
  }
}

