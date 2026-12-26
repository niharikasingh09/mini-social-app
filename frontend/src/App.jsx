import { useEffect, useState } from 'react';
import { api } from './api';
import Auth from './Auth.jsx';
import CreatePost from './CreatePost.jsx';
import PostCard from './PostCard.jsx';

const TABS = [['new', 'All Post'], ['liked', 'Most Liked'], ['commented', 'Most Commented']];

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const [status, setStatus] = useState('');
  const [reload, setReload] = useState(0);

  const saveUser = u => {
    u ? localStorage.setItem('user', JSON.stringify(u)) : localStorage.removeItem('user');
    setUser(u);
  };

  useEffect(() => {
    if (!user) return;
    let stale = false;
    setStatus('Loading posts…');
    api(`/posts?sort=${sort}&page=${page}`).then(d => {
      if (stale) return;
      setPosts(old => page === 1 ? d.posts : [...old, ...d.posts.filter(p => !old.some(o => o._id === p._id))]);
      setMore(d.hasMore);
      setStatus('');
    }).catch(e => !stale && setStatus(e.message));
    return () => { stale = true; };
  }, [user, sort, page, reload]);

  if (!user) return <Auth onLogin={saveUser} />;

  // POST with token; log out if the session has expired
  const send = (path, body) => api(path, body, user.token).catch(e => {
    if (e.status === 401) saveUser(null);
    throw e;
  });
  const update = post => setPosts(list => list.map(p => p._id === post._id ? post : p));
  const changeSort = s => { setPosts([]); setSort(s); setPage(1); };

  return (
    <>
      <header>
        <h1>Social</h1>
        <span className="me">@{user.username}</span>
        <button className="outline" onClick={() => saveUser(null)}>Log out</button>
      </header>
      <main>
        <CreatePost send={send} onPosted={() => { setSort('new'); setPage(1); setReload(n => n + 1); }} />
        <nav>{TABS.map(([key, label]) =>
          <button key={key} className={sort === key ? 'chip on' : 'chip'} onClick={() => changeSort(key)}>{label}</button>)}
        </nav>
        {posts.map(p => <PostCard key={p._id} post={p} me={user.username} send={send} update={update} />)}
        {status && <p className="status">{status}</p>}
        {!status && !posts.length && <p className="status">No posts yet. Write the first one.</p>}
        {more && !status && <button className="primary" onClick={() => setPage(page + 1)}>Load more</button>}
      </main>
    </>
  );
}
