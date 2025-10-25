import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import PostsList from './components/PostsList';
import PostDetail from './components/PostDetail';
import AdminForm from './components/AdminForm';

function App() {
  return (
    <Router>
      <div className="app">
        <nav className="navbar">
          <div className="container">
            <h1 className="logo">🔥 Hono Blog</h1>
            <ul className="nav-links">
              <li><Link to="/">ホーム</Link></li>
              <li><Link to="/admin">管理画面</Link></li>
            </ul>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<PostsList />} />
            <Route path="/post/:id" element={<PostDetail />} />
            <Route path="/admin" element={<AdminForm />} />
            <Route path="/admin/edit/:id" element={<AdminForm />} />
          </Routes>
        </main>

        <footer className="footer">
          <div className="container">
            <p>&copy; 2025 Hono Blog System - Built with Hono + React + Bun</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;

