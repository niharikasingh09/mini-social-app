import { useState } from 'react';

export default function PostCard({ post, me, send, update }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const liked = post.likes.includes(me);

  async function like() {
    if (busy) return;
    setBusy(true); setError('');
    // update the UI first, roll back if the request fails
    update({ ...post, likes: liked ? post.likes.filter(u => u !== me) : [...post.likes, me] });
    try { update(await send(`/posts/${post._id}/like`, {})); }
    catch (e) { update(post); setError(e.message); }
    setBusy(false);
  }

  async function comment(e) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true); setError('');
    try { update(await send(`/posts/${post._id}/comments`, { text })); setText(''); }
    catch (err) { setError(err.message); }
    setBusy(false);
  }

  return (
    <article className="card">
      <div className="row">
        <span className="avatar">{post.username[0].toUpperCase()}</span>
        <div>
          <strong>@{post.username}</strong>
          <small>{new Date(post.createdAt).toLocaleString()}</small>
        </div>
      </div>
      {post.text && <p className="text">{post.text}</p>}
      {post.image && <img src={post.image} alt={`Posted by ${post.username}`} loading="lazy" />}
      <div className="row between actions">
        <button className={liked ? 'liked' : ''} onClick={like} aria-pressed={liked}>{liked ? '❤️' : '🤍'} {post.likes.length}</button>
        <button onClick={() => setOpen(!open)} aria-expanded={open}>💬 {post.comments.length}</button>
      </div>
      {post.likes.length > 0 && <small>Liked by {post.likes.join(', ')}</small>}
      {error && <p role="alert">{error}</p>}
      {open && <>
        {post.comments.map(c => <p className="comment" key={c._id}><strong>{c.username}</strong> {c.text}</p>)}
        <form className="row" onSubmit={comment}>
          <input placeholder="Write a comment" maxLength="500" value={text} onChange={e => setText(e.target.value)} />
          <button className="primary" disabled={busy || !text.trim()}>Send</button>
        </form>
      </>}
    </article>
  );
}
