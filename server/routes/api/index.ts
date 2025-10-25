import { Hono } from 'hono';
import posts from './posts';

// 【ルーティング学習9】ルートグループ化とマウント
const api = new Hono();

// /api/posts配下にpostsルートをマウント
// postsルーターは内部でcommentsもマウントしている（/api/posts/:id/comments）
api.route('/posts', posts);

// API情報エンドポイント
api.get('/', (c) => {
  return c.json({
    success: true,
    message: 'Hono Blog API',
    version: '1.0.0',
    endpoints: {
      posts: '/api/posts',
      post_detail: '/api/posts/:id',
      post_by_category: '/api/posts/category/:category',
      post_by_tag: '/api/posts/tag/:tag',
      comments: '/api/posts/:id/comments',
    },
  });
});

export default api;

