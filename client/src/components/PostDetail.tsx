import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

interface Post {
  id: number;
  title: string;
  content: string;
  category: string;
  tags: string;
  created_at: string;
  updated_at: string;
}

interface Comment {
  id: number;
  post_id: number;
  author: string;
  content: string;
  created_at: string;
}

function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentForm, setCommentForm] = useState({ author: '', content: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchPost();
      fetchComments();
    }
  }, [id]);

  const fetchPost = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/posts/${id}`);
      const data = await response.json();

      if (data.success) {
        setPost(data.data);
      } else {
        setError(data.error || '記事の取得に失敗しました');
      }
    } catch (err) {
      setError('サーバーとの通信に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/posts/${id}/comments`);
      const data = await response.json();

      if (data.success) {
        setComments(data.data);
      }
    } catch (err) {
      console.error('コメント取得エラー:', err);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const response = await fetch(`/api/posts/${id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(commentForm),
      });

      const data = await response.json();

      if (data.success) {
        setCommentForm({ author: '', content: '' });
        fetchComments();
      } else {
        alert('コメントの投稿に失敗しました: ' + data.error);
      }
    } catch (err) {
      alert('サーバーとの通信に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">読み込み中...</div>;
  }

  if (error || !post) {
    return <div className="error">エラー: {error || '記事が見つかりません'}</div>;
  }

  return (
    <div>
      <Link to="/" className="back-button">
        ← 記事一覧に戻る
      </Link>

      <div className="post-detail">
        <h2 className="post-title">{post.title}</h2>
        <div className="post-meta">
          <span className="post-category">{post.category}</span>
          <span>{new Date(post.created_at).toLocaleDateString('ja-JP')}</span>
        </div>
        {post.tags && (
          <div className="post-tags">
            {post.tags.split(',').map((tag, index) => (
              <span key={index} className="tag">
                {tag.trim()}
              </span>
            ))}
          </div>
        )}
        <div className="post-content">{post.content}</div>
      </div>

      <div className="comments-section">
        <h3>コメント ({comments.length})</h3>

        {comments.map((comment) => (
          <div key={comment.id} className="comment">
            <div className="comment-author">{comment.author}</div>
            <div className="comment-content">{comment.content}</div>
            <div className="comment-date">
              {new Date(comment.created_at).toLocaleDateString('ja-JP')}
            </div>
          </div>
        ))}

        <form onSubmit={handleSubmitComment} className="form" style={{ marginTop: '2rem' }}>
          <h4 style={{ marginBottom: '1rem' }}>コメントを投稿</h4>

          <div className="form-group">
            <label>名前</label>
            <input
              type="text"
              value={commentForm.author}
              onChange={(e) =>
                setCommentForm({ ...commentForm, author: e.target.value })
              }
              required
            />
          </div>

          <div className="form-group">
            <label>コメント</label>
            <textarea
              value={commentForm.content}
              onChange={(e) =>
                setCommentForm({ ...commentForm, content: e.target.value })
              }
              required
              style={{ minHeight: '100px' }}
            />
          </div>

          <button type="submit" className="button button-primary" disabled={submitting}>
            {submitting ? '投稿中...' : 'コメントを投稿'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default PostDetail;

