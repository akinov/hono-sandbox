import { z } from 'zod';

// 記事作成用のバリデーションスキーマ
export const createPostSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です').max(200, 'タイトルは200文字以内です'),
  content: z.string().min(1, 'コンテンツは必須です'),
  category: z.string().min(1, 'カテゴリーは必須です'),
  tags: z.string().optional().default(''),
});

// 記事更新用のバリデーションスキーマ
export const updatePostSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  tags: z.string().optional(),
});

// コメント作成用のバリデーションスキーマ
export const createCommentSchema = z.object({
  author: z.string().min(1, '投稿者名は必須です').max(100, '投稿者名は100文字以内です'),
  content: z.string().min(1, 'コメント内容は必須です').max(1000, 'コメントは1000文字以内です'),
});

// クエリパラメータのバリデーション
export const querySchema = z.object({
  page: z.string().optional().transform(val => val ? parseInt(val, 10) : 1),
  limit: z.string().optional().transform(val => val ? parseInt(val, 10) : 10),
  category: z.string().optional(),
  tag: z.string().optional(),
});

