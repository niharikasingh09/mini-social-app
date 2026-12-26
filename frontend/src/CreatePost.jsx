import { useState } from 'react';

// Shrink the image in the browser so it stays small in MongoDB
async function compress(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = img.width * scale; c.height = img.height * scale;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

export default function CreatePost({ send, onPosted }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function pick(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try { setImage(await compress(file)); setError(''); }
    catch { setError('Could not read that image'); }
  }

  async function submit() {
    setBusy(true); setError('');
    try {
      await send('/posts', { text, image });
      setText(''); setImage(''); onPosted();
    } catch (e) { setError(e.message); }
    setBusy(false);
  }

  return (
    <section className="card">
      <h2>Create Post</h2>
      <textarea placeholder="What's on your mind?" maxLength="2000" value={text} onChange={e => setText(e.target.value)} />
      {image && <><img src={image} alt="Selected" /><button className="link" onClick={() => setImage('')}>Remove image</button></>}
      {error && <p role="alert">{error}</p>}
      <div className="row between">
        <label className="link">🖼️ Photo<input type="file" accept="image/*" onChange={pick} hidden /></label>
        <button className="primary" disabled={busy || (!text.trim() && !image)} onClick={submit}>Post</button>
      </div>
    </section>
  );
}
