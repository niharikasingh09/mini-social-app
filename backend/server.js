import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const { Schema, model } = mongoose;
const { MONGO_URI, JWT_SECRET, CLIENT_URL, PORT = 5000 } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error('Set MONGO_URI and JWT_SECRET');

// Only two collections: users and posts
const User = model('User', new Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
}, { timestamps: true }));

const Post = model('Post', new Schema({
  username: String,
  text: { type: String, maxlength: 2000 },
  image: String,
  likes: [String],
  comments: [{ username: String, text: { type: String, maxlength: 500 }, createdAt: { type: Date, default: Date.now } }]
}, { timestamps: true }));

const app = express();
app.use(cors({ origin: CLIENT_URL || '*' }));
app.use(express.json({ limit: '3mb' }));

const fail = (res, message, code = 400) => res.status(code).json({ message });
const session = user => ({ username: user.username, token: jwt.sign({ username: user.username }, JWT_SECRET, { expiresIn: '7d' }) });

function auth(req, res, next) {
  try {
    req.user = jwt.verify(req.headers.authorization?.split(' ')[1], JWT_SECRET);
    next();
  } catch { fail(res, 'Please log in again', 401); }
}

app.post('/api/auth/signup', async (req, res) => {
  const b = req.body || {};
  const username = String(b.username || '').trim().toLowerCase();
  const email = String(b.email || '').trim().toLowerCase();
  const password = String(b.password || '');
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return fail(res, 'Username needs 3-20 letters, numbers or _');
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(res, 'Enter a valid email');
  if (password.length < 6) return fail(res, 'Password needs at least 6 characters');
  const user = await User.create({ username, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

app.post('/api/auth/login', async (req, res) => {
  const b = req.body || {};
  const user = await User.findOne({ email: String(b.email || '').trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(String(b.password || ''), user.password))) return fail(res, 'Wrong email or password', 401);
  res.json(session(user));
});

app.get('/api/posts', async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const sort = { liked: { likeCount: -1, createdAt: -1 }, commented: { commentCount: -1, createdAt: -1 } }[req.query.sort] || { createdAt: -1 };
  const posts = await Post.aggregate([
    { $addFields: { likeCount: { $size: '$likes' }, commentCount: { $size: '$comments' } } },
    { $sort: sort }, { $skip: (page - 1) * 10 }, { $limit: 11 }
  ]).allowDiskUse(true);
  res.json({ posts: posts.slice(0, 10), hasMore: posts.length > 10 });
});

app.post('/api/posts', auth, async (req, res) => {
  const text = String(req.body?.text || '').trim();
  const image = String(req.body?.image || '');
  if (!text && !image) return fail(res, 'Add some text or an image');
  if (image && !image.startsWith('data:image/')) return fail(res, 'Invalid image');
  res.status(201).json(await Post.create({ username: req.user.username, text, image }));
});

app.post('/api/posts/:id/like', auth, async (req, res) => {
  const { id } = req.params, { username } = req.user;
  const added = await Post.updateOne({ _id: id, likes: { $ne: username } }, { $addToSet: { likes: username } });
  if (!added.modifiedCount) await Post.updateOne({ _id: id }, { $pull: { likes: username } });
  const post = await Post.findById(id);
  post ? res.json(post) : fail(res, 'Post not found', 404);
});

app.post('/api/posts/:id/comments', auth, async (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text) return fail(res, 'Comment is empty');
  const post = await Post.findByIdAndUpdate(req.params.id,
    { $push: { comments: { username: req.user.username, text } } }, { new: true, runValidators: true });
  post ? res.json(post) : fail(res, 'Post not found', 404);
});

app.use((err, req, res, next) => {
  if (err.code === 11000) return fail(res, 'Username or email already taken', 409);
  if (err.type === 'entity.too.large') return fail(res, 'Image is too large', 413);
  if (err.name === 'CastError' || err.name === 'ValidationError') return fail(res, 'Invalid input');
  console.error(err);
  fail(res, 'Server error', 500);
});

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log('API on port ' + PORT));
