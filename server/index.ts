import { Hono } from 'hono';
import { logger } from 'hono/logger';
import { cors } from 'hono/cors';
import { prettyJSON } from 'hono/pretty-json';
import { serveStatic } from 'hono/bun';
import api from './routes/api';
import { errorHandler } from './middleware/error';
import { requestLogger } from './middleware/auth';

const app = new Hono();

// 【ミドルウェア学習1】組み込みロガー
app.use('*', logger());

// 【ミドルウェア学習2】CORS設定
app.use('/api/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'X-Admin-Key'],
}));

// 【ミドルウェア学習3】Pretty JSON（開発時に便利）
app.use('/api/*', prettyJSON());

// 【ミドルウェア学習4】カスタムミドルウェア
app.use('*', requestLogger);

// 【エラーハンドリング】カスタムエラーハンドラー
app.onError(errorHandler);

// 【ルーティング学習10】ワイルドカードルーティング
// /api/*配下のすべてのルートにAPIルーターをマウント
app.route('/api', api);

// 【Context API学習】リクエスト情報の取得
app.get('/debug/info', (c) => {
  return c.json({
    method: c.req.method,
    url: c.req.url,
    path: c.req.path,
    headers: Object.fromEntries(c.req.raw.headers.entries()),
    query: c.req.query(),
  });
});

// 【レスポンス形式学習1】HTMLレスポンス（デモ用）
app.get('/demo/html', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Hono Demo</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 50px auto; padding: 20px; }
          h1 { color: #E36002; }
        </style>
      </head>
      <body>
        <h1>🔥 Hono HTMLレスポンスのデモ</h1>
        <p>これはc.html()を使ったHTMLレスポンスの例です。</p>
        <p><a href="/">Reactアプリに戻る</a></p>
        <p>APIドキュメント: <a href="/api">/api</a></p>
      </body>
    </html>
  `);
});

// 【レスポンス形式学習2】Streamレスポンス
app.get('/demo/stream', (c) => {
  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      for (let i = 1; i <= 5; i++) {
        controller.enqueue(encoder.encode(`データチャンク ${i}\n`));
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      controller.close();
    },
  });

  return c.body(stream, 200, {
    'Content-Type': 'text/plain; charset=utf-8',
  });
});

// 【静的ファイル配信】Reactアプリのビルド結果を配信
app.use('/assets/*', serveStatic({ root: './dist' }));
app.use('/vite.svg', serveStatic({ path: './dist/vite.svg' }));

// SPAのフォールバック：API以外のすべてのルートでindex.htmlを返す
app.get('*', serveStatic({ path: './dist/index.html' }));

// 404ハンドリング（JSONレスポンス用）
app.notFound((c) => {
  // APIリクエストの場合のみJSONを返す
  if (c.req.path.startsWith('/api/')) {
    return c.json({ success: false, error: 'ルートが見つかりません' }, 404);
  }
  // それ以外はReactアプリにフォールバック（上のserveStaticで処理）
  return c.text('Not Found', 404);
});

// サーバー起動
const port = parseInt(process.env.PORT || '3000');

console.log(`🚀 サーバーを起動しています...`);

export default {
  port,
  fetch: app.fetch,
};

