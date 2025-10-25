# Hono学習プロジェクト - フルスタックブログシステム

Bun + Hono + React を使用したフルスタックのブログシステムです。Honoの主要機能を網羅的に学習できるように設計されています。

## 🎯 学習内容

### 1. ルーティング（複数種類）

#### ✅ 基本的なルーティング
- `GET /api/posts` - 記事一覧取得
- `POST /api/posts` - 記事作成
- `PUT /api/posts/:id` - 記事更新
- `DELETE /api/posts/:id` - 記事削除

#### ✅ パスパラメータルーティング
- `GET /api/posts/:id` - 動的なIDパラメータ
- `GET /api/posts/category/:category` - カテゴリー別記事取得
- `GET /api/posts/tag/:tag` - タグ検索

#### ✅ 正規表現ルーティング
- `GET /api/posts/:id{[0-9]+}` - 数値IDのみマッチ
- `GET /api/posts/:id{[0-9]+}/summary` - サマリー取得

#### ✅ ネストされたルーティング
- `GET /api/posts/:postId/comments` - 特定記事のコメント取得
- `POST /api/posts/:postId/comments` - コメント追加

#### ✅ ルートグループ化とマウント
- `/api/*` 配下にAPIルーターをマウント
- 複数のHonoインスタンスを組み合わせ

#### ✅ ワイルドカードルーティング
- `app.use('/api/*')` - API全体にミドルウェア適用

### 2. ミドルウェア

#### ✅ 組み込みミドルウェア
- `logger()` - リクエストログ
- `cors()` - CORS設定
- `prettyJSON()` - JSONの整形出力

#### ✅ カスタムミドルウェア
- `requestLogger` - カスタムログミドルウェア
- `simpleAuth` - シンプルな認証ミドルウェア（デモ用）

### 3. バリデーション

- **Zod** を使用したスキーマバリデーション
- `@hono/zod-validator` による型安全なバリデーション
- リクエストボディ、クエリパラメータの検証

### 4. レスポンス形式

- ✅ `c.json()` - JSONレスポンス
- ✅ `c.html()` - HTMLレスポンス（`/demo/html`）
- ✅ `c.body()` - Streamレスポンス（`/demo/stream`）

### 5. Context API

- `c.req.param()` - パスパラメータ取得
- `c.req.query()` - クエリパラメータ取得
- `c.req.valid()` - バリデーション済みデータ取得
- `c.req.header()` - ヘッダー取得
- `c.req.method` - HTTPメソッド
- `c.req.path` - リクエストパス

### 6. エラーハンドリング

- カスタムエラーハンドラー（`app.onError()`）
- Zodバリデーションエラーのハンドリング
- 404ハンドリング（`app.notFound()`）

### 7. データベース統合

- **Bun組み込みSQLite** (`bun:sqlite`)
- CRUD操作
- トランザクション（WALモード）
- インデックス作成

### 8. 静的ファイル配信

- `serveStatic()` によるReactアプリの配信
- SPAのフォールバック処理

### 9. 環境変数管理

- `.env` ファイルによる設定管理
- `process.env` でアクセス

## 🛠 技術スタック

- **ランタイム**: Bun
- **バックエンド**: Hono
- **データベース**: SQLite (Bun組み込み)
- **バリデーション**: Zod
- **フロントエンド**: React + TypeScript
- **ビルドツール**: Vite

## 📁 ディレクトリ構造

```
hono-sandbox/
├── server/                   # バックエンド
│   ├── index.ts              # メインエントリーポイント
│   ├── db/
│   │   ├── schema.ts         # データベーススキーマ
│   │   └── connection.ts     # DB接続
│   ├── routes/
│   │   └── api/
│   │       ├── posts.ts      # 記事API（複数のルーティング方式）
│   │       ├── comments.ts   # コメントAPI
│   │       └── index.ts      # APIルートグループ
│   ├── middleware/
│   │   ├── auth.ts           # カスタム認証ミドルウェア
│   │   └── error.ts          # エラーハンドリング
│   └── validators/
│       └── post.ts           # Zodスキーマ
├── client/                   # フロントエンド
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── PostsList.tsx
│   │   │   ├── PostDetail.tsx
│   │   │   └── AdminForm.tsx
│   │   └── styles/
│   │       └── index.css
│   └── vite.config.ts
└── dist/                     # Viteビルド出力
```

## 🚀 セットアップと起動

### 1. 依存関係のインストール

```bash
# ルートディレクトリで
bun install

# クライアントの依存関係
cd client
bun install
cd ..
```

### 2. フロントエンドのビルド

```bash
cd client
bun run build
cd ..
```

### 3. サーバーの起動

```bash
# 開発モード（ホットリロード有効）
bun run dev

# または通常起動
bun run start
```

サーバーは `http://localhost:3000` で起動します。

### 4. フロントエンドの開発モード（オプション）

フロントエンドを開発する場合は、別のターミナルで：

```bash
cd client
bun run dev
```

Viteの開発サーバーが `http://localhost:5173` で起動し、APIは `http://localhost:3000` にプロキシされます。

## 📚 APIエンドポイント

### 記事API

| メソッド | エンドポイント | 説明 |
|---------|--------------|------|
| GET | `/api/posts` | 記事一覧取得（ページネーション、フィルタリング対応） |
| GET | `/api/posts/:id` | 記事詳細取得 |
| GET | `/api/posts/:id/summary` | 記事サマリー取得 |
| GET | `/api/posts/category/:category` | カテゴリー別記事取得 |
| GET | `/api/posts/tag/:tag` | タグ検索 |
| POST | `/api/posts` | 記事作成 |
| PUT | `/api/posts/:id` | 記事更新 |
| DELETE | `/api/posts/:id` | 記事削除 |

### コメントAPI

| メソッド | エンドポイント | 説明 |
|---------|--------------|------|
| GET | `/api/posts/:postId/comments` | 特定記事のコメント一覧 |
| POST | `/api/posts/:postId/comments` | コメント追加 |
| DELETE | `/api/comments/:id` | コメント削除 |

### デモエンドポイント

| メソッド | エンドポイント | 説明 |
|---------|--------------|------|
| GET | `/api` | API情報 |
| GET | `/debug/info` | リクエスト情報（Context API学習用） |
| GET | `/demo/html` | HTMLレスポンスのデモ |
| GET | `/demo/stream` | Streamレスポンスのデモ |

## 🧪 APIテスト例

### 記事一覧取得

```bash
curl http://localhost:3000/api/posts
```

### 記事作成

```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "新しい記事",
    "content": "これは新しい記事の内容です。",
    "category": "tutorial",
    "tags": "hono,tutorial"
  }'
```

### カテゴリーで絞り込み

```bash
curl http://localhost:3000/api/posts?category=technology
```

### コメント追加

```bash
curl -X POST http://localhost:3000/api/posts/1/comments \
  -H "Content-Type: application/json" \
  -d '{
    "author": "山田太郎",
    "content": "素晴らしい記事ですね！"
  }'
```

## 🎨 フロントエンド機能

- ✅ 記事一覧表示（カテゴリー、タグでフィルタリング）
- ✅ 記事詳細表示
- ✅ コメント表示・投稿
- ✅ 管理画面（記事作成・編集・削除）
- ✅ モダンなUIデザイン

## 📖 学習のポイント

### ルーティング

このプロジェクトでは、Honoの様々なルーティング方式を実装しています：

1. **基本ルーティング**: HTTP メソッド別のルート定義
2. **パスパラメータ**: `:id` を使った動的ルート
3. **正規表現**: `{[0-9]+}` で数値のみマッチ
4. **ネストルーティング**: 親子関係のあるルート
5. **グループ化**: `app.route()` で関連ルートをまとめる
6. **マウント**: 複数の Hono インスタンスを組み合わせ

### ミドルウェアの適用順序

```typescript
app.use('*', globalMiddleware);          // すべてのルートに適用
app.use('/api/*', apiMiddleware);        // API配下のみに適用
app.route('/api', apiRouter);            // ルーターをマウント
app.get('*', fallbackHandler);           // フォールバック
```

### Zodによる型安全なバリデーション

```typescript
const schema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1),
});

app.post('/', zValidator('json', schema), (c) => {
  const data = c.req.valid('json'); // 型安全にアクセス
});
```

## 🔍 デバッグとモニタリング

### リクエスト情報の確認

```bash
curl http://localhost:3000/debug/info
```

### ログ

サーバーコンソールで各リクエストのログを確認できます：

```
[GET] /api/posts - 200 (15ms)
[POST] /api/posts - 201 (23ms)
```

## 🌟 次のステップ

このプロジェクトを拡張するアイデア：

- [ ] JWT認証の実装
- [ ] ファイルアップロード機能
- [ ] ページネーションの改善
- [ ] 全文検索機能
- [ ] WebSocket によるリアルタイム更新
- [ ] テストの追加（Bun Test）
- [ ] Docker化
- [ ] Cloudflare Workers へのデプロイ

## 📝 ライセンス

MIT

## 🙏 参考リンク

- [Hono 公式ドキュメント](https://hono.dev/)
- [Bun 公式サイト](https://bun.sh/)
- [React 公式ドキュメント](https://react.dev/)
- [Zod ドキュメント](https://zod.dev/)

