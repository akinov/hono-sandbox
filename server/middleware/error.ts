import { Context } from 'hono';
import { ZodError } from 'zod';

// カスタムエラーハンドリングミドルウェア
export const errorHandler = (err: Error, c: Context) => {
  console.error('エラーが発生しました:', err);

  // Zodバリデーションエラー
  if (err instanceof ZodError) {
    return c.json(
      {
        success: false,
        error: 'バリデーションエラー',
        details: err.errors.map(e => ({
          path: e.path.join('.'),
          message: e.message,
        })),
      },
      400
    );
  }

  // その他のエラー
  return c.json(
    {
      success: false,
      error: err.message || '内部サーバーエラー',
    },
    500
  );
};

