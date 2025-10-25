import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import db from '../../../db/connection';
import { Comment } from '../../../db/schema';
import { createCommentSchema } from '../../../validators/post';

// 【ルーティング学習8】ネストされたルーティング - 改善版
// このルーターは /api/posts/:id/comments にマウントされる前提
// つまり、ここでは '/' や '/:commentId' のようなパスを定義する

const comments = new Hono();

// GET /api/posts/:id/comments - 特定記事のコメント一覧
comments.get('/', (c) => {
  // 親ルートのパラメータ (:id) を取得
  const postId = c.req.param('id')!; // 必ず存在する（posts/:id{[0-9]+}/commentsでマウントされるため）

  const allComments = db.query('SELECT * FROM comments WHERE post_id = ? ORDER BY created_at DESC').all(postId) as Comment[];

  return c.json({ success: true, data: allComments, count: allComments.length });
});

// POST /api/posts/:id/comments - コメント追加
comments.post('/', zValidator('json', createCommentSchema), (c) => {
  const postId = c.req.param('id')!; // 必ず存在する
  const data = c.req.valid('json');

  const result = db.query(`
    INSERT INTO comments (post_id, author, content)
    VALUES (?, ?, ?)
  `).run(postId, data.author, data.content);

  const newComment = db.query('SELECT * FROM comments WHERE id = ?').get(result.lastInsertRowid) as Comment;

  return c.json({ success: true, data: newComment }, 201);
});

// DELETE /api/posts/:id/comments/:commentId - コメント削除
comments.delete('/:commentId{[0-9]+}', (c) => {
  const postId = c.req.param('id')!; // 必ず存在する
  const commentId = c.req.param('commentId')!;

  const existing = db.query('SELECT * FROM comments WHERE id = ? AND post_id = ?').get(commentId, postId);
  if (!existing) {
    return c.json({ success: false, error: 'コメントが見つかりません' }, 404);
  }

  db.query('DELETE FROM comments WHERE id = ?').run(commentId);

  return c.json({ success: true, message: 'コメントを削除しました' });
});

export default comments;

