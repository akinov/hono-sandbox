import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

interface PostForm {
  title: string;
  content: string;
  category: string;
  tags: string;
}

function AdminForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState<PostForm>({
    title: '',
    content: '',
    category: 'technology',
    tags: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchPost();
    }
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await fetch(`/api/posts/${id}`);
      const data = await response.json();

      if (data.success) {
        setForm({
          title: data.data.title,
          content: data.data.content,
          category: data.data.category,
          tags: data.data.tags,
        });
      }
    } catch (err) {
      console.error('記事取得エラー:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const url = id ? `/api/posts/${id}` : '/api/posts';
      const method = id ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (data.success) {
        alert(id ? '記事を更新しました' : '記事を作成しました');
        navigate('/');
      } else {
        setError(data.error || '操作に失敗しました');
      }
    } catch (err) {
      setError('サーバーとの通信に失敗しました');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;

    if (!confirm('本当に削除しますか？')) {
      return;
    }

    try {
      const response = await fetch(`/api/posts/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        alert('記事を削除しました');
        navigate('/');
      } else {
        alert('削除に失敗しました: ' + data.error);
      }
    } catch (err) {
      alert('サーバーとの通信に失敗しました');
    }
  };

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>
        {id ? '記事を編集' : '新しい記事を作成'}
      </h2>

      {error && <div className="error" style={{ marginBottom: '1rem' }}>{error}</div>}

      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label>タイトル *</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        <div className="form-group">
          <label>カテゴリー *</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          >
            <option value="technology">テクノロジー</option>
            <option value="tools">ツール</option>
            <option value="tutorial">チュートリアル</option>
          </select>
        </div>

        <div className="form-group">
          <label>タグ（カンマ区切り）</label>
          <input
            type="text"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="例: hono,typescript,web"
          />
        </div>

        <div className="form-group">
          <label>コンテンツ *</label>
          <textarea
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            required
          />
        </div>

        <div>
          <button type="submit" className="button button-primary" disabled={submitting}>
            {submitting ? '送信中...' : id ? '更新' : '作成'}
          </button>

          <button
            type="button"
            className="button button-secondary"
            onClick={() => navigate('/')}
          >
            キャンセル
          </button>

          {id && (
            <button
              type="button"
              className="button button-secondary"
              onClick={handleDelete}
              style={{ marginLeft: '0.5rem', background: '#d32f2f', color: 'white' }}
            >
              削除
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default AdminForm;

