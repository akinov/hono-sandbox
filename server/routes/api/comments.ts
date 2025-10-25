import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import db from '../../db/connection';
import { Comment } from '../../db/schema';
import { createCommentSchema } from '../../validators/post';

const comments = new Hono();

// 【ルーティング学習8】ネストされたルーティング
// 特定の記事のコメント一覧取得
comments.get('/posts/:postId{[0-9]+}/comments', (c) => {
  const postId = c.req.param('postId');

  // 記事の存在確認
  const post = db.query('SELECT id FROM posts WHERE id = ?').get(postId);
  if (!post) {
    return c.json({ success: false, error: '記事が見つかりません' }, 404);
  }

  const allComments = db.query('SELECT * FROM comments WHERE post_id = ? ORDER BY created_at DESC').all(postId) as Comment[];

  return c.json({ success: true, data: allComments, count: allComments.length });
});

// 特定の記事にコメントを追加
comments.post('/posts/:postId{[0-9]+}/comments', zValidator('json', createCommentSchema), (c) => {
  const postId = c.req.param('postId');
  const data = c.req.valid('json');

  // 記事の存在確認
  const post = db.query('SELECT id FROM posts WHERE id = ?').get(postId);
  if (!post) {
    return c.json({ success: false, error: '記事が見つかりません' }, 404);
  }

  const result = db.query(`
    INSERT INTO comments (post_id, author, content)
    VALUES (?, ?, ?)
  `).run(postId, data.author, data.content);

  const newComment = db.query('SELECT * FROM comments WHERE id = ?').get(result.lastInsertRowid) as Comment;

  return c.json({ success: true, data: newComment }, 201);
});

// コメント削除
comments.delete('/comments/:id{[0-9]+}', (c) => {
  const id = c.req.param('id');

  const existing = db.query('SELECT * FROM comments WHERE id = ?').get(id);
  if (!existing) {
    return c.json({ success: false, error: 'コメントが見つかりません' }, 404);
  }

  db.query('DELETE FROM comments WHERE id = ?').run(id);

  return c.json({ success: true, message: 'コメントを削除しました' });
});

export default comments;

