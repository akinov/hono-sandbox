import { Context, Next } from 'hono';

// シンプルな認証ミドルウェア（デモ用）
// 実際のプロダクションではJWTやセッション管理を使用してください
export const simpleAuth = async (c: Context, next: Next) => {
  // デモ用：特定のヘッダーをチェック
  const authHeader = c.req.header('X-Admin-Key');

  if (!authHeader || authHeader !== 'demo-admin-key') {
    return c.json(
      {
        success: false,
        error: '認証が必要です',
      },
      401
    );
  }

  await next();
};

// リクエストログミドルウェア
export const requestLogger = async (c: Context, next: Next) => {
  const start = Date.now();
  const method = c.req.method;
  const path = c.req.path;

  await next();

  const elapsed = Date.now() - start;
  console.log(`[${method}] ${path} - ${c.res.status} (${elapsed}ms)`);
};

