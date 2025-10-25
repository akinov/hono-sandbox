import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface Post {
  id: number;
  title: string;
  content: string;
  category: string;
  tags: string;
  created_at: string;
  updated_at: string;
}

function PostsList() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState('');
  const [tag, setTag] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPosts();
  }, [category, tag]);

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);

    try {
      let url = '/api/posts';
      const params = new URLSearchParams();

      if (category) params.append('category', category);
      if (tag) params.append('tag', tag);

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setPosts(data.data);
      } else {
        setError(data.error || 'データの取得に失敗しました');
      }
    } catch (err) {
      setError('サーバーとの通信に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  const handlePostClick = (id: number) => {
    navigate(`/post/${id}`);
  };

  if (loading) {
    return <div className="loading">読み込み中...</div>;
  }

  if (error) {
    return <div className="error">エラー: {error}</div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: '1.5rem' }}>記事一覧</h2>

      <div className="filters">
        <div className="filter-group">
          <label>カテゴリーで絞り込み</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">すべて</option>
            <option value="technology">テクノロジー</option>
            <option value="tools">ツール</option>
            <option value="tutorial">チュートリアル</option>
          </select>
        </div>

        <div className="filter-group">
          <label>タグで絞り込み</label>
          <select value={tag} onChange={(e) => setTag(e.target.value)}>
            <option value="">すべて</option>
            <option value="hono">hono</option>
            <option value="typescript">typescript</option>
            <option value="bun">bun</option>
            <option value="react">react</option>
          </select>
        </div>
      </div>

      <div className="posts-list">
        {posts.length === 0 ? (
          <p>記事がありません</p>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="post-card"
              onClick={() => handlePostClick(post.id)}
            >
              <h3 className="post-title">{post.title}</h3>
              <div className="post-meta">
                <span className="post-category">{post.category}</span>
                <span>{new Date(post.created_at).toLocaleDateString('ja-JP')}</span>
              </div>
              <p className="post-excerpt">
                {post.content.length > 150
                  ? post.content.substring(0, 150) + '...'
                  : post.content}
              </p>
              {post.tags && (
                <div className="post-tags">
                  {post.tags.split(',').map((tag, index) => (
                    <span key={index} className="tag">
                      {tag.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default PostsList;

