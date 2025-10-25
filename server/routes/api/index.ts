import { Hono } from 'hono';
import posts from './posts';
import comments from './comments';

// 【ルーティング学習9】ルートグループ化とマウント
const api = new Hono();

// /api/posts配下にpostsルートをマウント
api.route('/posts', posts);

// /api配下にcommentsルートをマウント（/api/posts/:id/commentsのようなネストされたルートも含む）
api.route('/', comments);

// API情報エンドポイント
api.get('/', (c) => {
  return c.json({
    success: true,
    message: 'Hono Blog API',
    version: '1.0.0',
    endpoints: {
      posts: '/api/posts',
      comments: '/api/posts/:postId/comments',
    },
  });
});

export default api;

