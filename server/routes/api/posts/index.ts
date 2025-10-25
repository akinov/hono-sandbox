import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import db from '../../../db/connection';
import { Post } from '../../../db/schema';
import { createPostSchema, updatePostSchema, querySchema } from '../../../validators/post';
import comments from './comments';

const posts = new Hono();

// 【ルーティング学習1】基本的なGETルーティング
// 記事一覧取得（ページネーション、フィルタリング対応）
posts.get('/', zValidator('query', querySchema), (c) => {
  const { page, limit, category, tag } = c.req.valid('query');
  const offset = (page - 1) * limit;

  let query = 'SELECT * FROM posts';
  let countQuery = 'SELECT COUNT(*) as total FROM posts';
  const params: any[] = [];
  const conditions: string[] = [];

  // カテゴリーフィルター
  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }

  // タグフィルター
  if (tag) {
    conditions.push('tags LIKE ?');
    params.push(`%${tag}%`);
  }

  if (conditions.length > 0) {
    const whereClause = ' WHERE ' + conditions.join(' AND ');
    query += whereClause;
    countQuery += whereClause;
  }

  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';

  const allPosts = db.query(query).all(...params, limit, offset) as Post[];
  const { total } = db.query(countQuery).get(...params) as { total: number };

  return c.json({
    success: true,
    data: allPosts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// 【ルーティング学習2】パスパラメータルーティング（:id）
// 記事詳細取得
posts.get('/:id', (c) => {
  const id = c.req.param('id');
  const post = db.query('SELECT * FROM posts WHERE id = ?').get(id) as Post | undefined;

  if (!post) {
    return c.json({ success: false, error: '記事が見つかりません' }, 404);
  }

  return c.json({ success: true, data: post });
});

// 【ルーティング学習3】正規表現ルーティング（数値のみ）
// 記事IDが数値の場合のみマッチ（:id{[0-9]+}）
posts.get('/:id{[0-9]+}/summary', (c) => {
  const id = c.req.param('id');
  const post = db.query('SELECT id, title, category, created_at FROM posts WHERE id = ?').get(id) as Partial<Post> | undefined;

  if (!post) {
    return c.json({ success: false, error: '記事が見つかりません' }, 404);
  }

  return c.json({ success: true, data: post });
});

// 【ルーティング学習4】POSTリクエスト（記事作成）
posts.post('/', zValidator('json', createPostSchema), (c) => {
  const data = c.req.valid('json');

  const result = db.query(`
    INSERT INTO posts (title, content, category, tags)
    VALUES (?, ?, ?, ?)
  `).run(data.title, data.content, data.category, data.tags);

  const newPost = db.query('SELECT * FROM posts WHERE id = ?').get(result.lastInsertRowid) as Post;

  return c.json({ success: true, data: newPost }, 201);
});

// 【ルーティング学習5】PUTリクエスト（記事更新）
posts.put('/:id{[0-9]+}', zValidator('json', updatePostSchema), (c) => {
  const id = c.req.param('id');
  const data = c.req.valid('json');

  // 記事の存在確認
  const existing = db.query('SELECT * FROM posts WHERE id = ?').get(id);
  if (!existing) {
    return c.json({ success: false, error: '記事が見つかりません' }, 404);
  }

  // 更新フィールドを動的に構築
  const updates: string[] = [];
  const params: any[] = [];

  if (data.title !== undefined) {
    updates.push('title = ?');
    params.push(data.title);
  }
  if (data.content !== undefined) {
    updates.push('content = ?');
    params.push(data.content);
  }
  if (data.category !== undefined) {
    updates.push('category = ?');
    params.push(data.category);
  }
  if (data.tags !== undefined) {
    updates.push('tags = ?');
    params.push(data.tags);
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  db.query(`UPDATE posts SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  const updatedPost = db.query('SELECT * FROM posts WHERE id = ?').get(id) as Post;

  return c.json({ success: true, data: updatedPost });
});

// 【ルーティング学習6】DELETEリクエスト（記事削除）
posts.delete('/:id{[0-9]+}', (c) => {
  const id = c.req.param('id');

  const existing = db.query('SELECT * FROM posts WHERE id = ?').get(id);
  if (!existing) {
    return c.json({ success: false, error: '記事が見つかりません' }, 404);
  }

  db.query('DELETE FROM posts WHERE id = ?').run(id);

  return c.json({ success: true, message: '記事を削除しました' });
});

// 【ルーティング学習7】複数パスパラメータ
// カテゴリー別記事一覧
posts.get('/category/:category', (c) => {
  const category = c.req.param('category');
  const allPosts = db.query('SELECT * FROM posts WHERE category = ? ORDER BY created_at DESC').all(category) as Post[];

  return c.json({ success: true, data: allPosts, count: allPosts.length });
});

// タグ検索
posts.get('/tag/:tag', (c) => {
  const tag = c.req.param('tag');
  const allPosts = db.query('SELECT * FROM posts WHERE tags LIKE ? ORDER BY created_at DESC').all(`%${tag}%`) as Post[];

  return c.json({ success: true, data: allPosts, count: allPosts.length });
});

// 【ルーティング学習9】サブリソースのマウント
// コメント機能を記事のサブルートとしてマウント
// /api/posts/:id/comments 配下にコメントルーターを統合
posts.route('/:id{[0-9]+}/comments', comments);

export default posts;

