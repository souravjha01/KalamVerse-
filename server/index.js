import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import db from './db.js';
import { sendOtpEmail } from './mailer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, '..', 'dist');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'kalamverse-dev-secret-change-in-prod';

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// ── Helpers ───────────────────────────────────────────────────────────────────
const sanitizeUser = (row) => {
  if (!row) return null;
  const followersCount = db.prepare("SELECT COUNT(*) as c FROM verse_swipes WHERE publisher_id = ? AND direction = 'right'").get(row.id)?.c || 0;
  const followingCount = db.prepare("SELECT COUNT(*) as c FROM verse_swipes WHERE author_id = ? AND direction = 'right'").get(row.id)?.c || 0;
  const manuscriptsCount = db.prepare('SELECT COUNT(*) as c FROM posts WHERE author_id = ?').get(row.id)?.c || 0;

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    username: row.username,
    role: row.role,
    type: row.type,
    bio: row.bio,
    avatar: row.avatar,
    location: row.location,
    website: row.website,
    isVerified: Boolean(row.is_verified),
    joinedDate: row.joined_date,
    followersCount,
    followingCount,
    manuscriptsCount,
  };
};

const signToken = (user) =>
  jwt.sign({ sub: user.id, email: user.email, type: user.type }, JWT_SECRET, { expiresIn: '7d' });

const verifyStoredOtp = async (cleanEmail, otp) => {
  if (!otp || !String(otp).trim()) {
    return { ok: false, status: 400, error: 'Please enter the 6-digit OTP sent to your email.' };
  }
  const record = db.prepare('SELECT * FROM otp_codes WHERE email = ?').get(cleanEmail);
  if (!record) {
    return { ok: false, status: 400, error: 'No OTP requested for this email. Please request a new code.' };
  }
  if (Date.now() > record.expires_at) {
    db.prepare('DELETE FROM otp_codes WHERE email = ?').run(cleanEmail);
    return { ok: false, status: 400, error: 'OTP has expired. Please request a new code.' };
  }
  if (record.attempts >= 5) {
    db.prepare('DELETE FROM otp_codes WHERE email = ?').run(cleanEmail);
    return { ok: false, status: 429, error: 'Too many invalid attempts. Please request a new OTP.' };
  }

  const isMatch = await bcrypt.compare(String(otp).trim(), record.code_hash);
  if (!isMatch) {
    db.prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE email = ?').run(cleanEmail);
    return { ok: false, status: 401, error: 'Invalid OTP code. Please check your email and try again.' };
  }

  db.prepare('DELETE FROM otp_codes WHERE email = ?').run(cleanEmail);
  return { ok: true };
};

const optionalAuth = (req, _res, next) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(auth.slice(7), JWT_SECRET);
    } catch {
      req.user = null;
    }
  }
  next();
};

const requireAuth = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  try {
    req.user = jwt.verify(auth.slice(7), JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired session. Please sign in again.' });
  }
};

const formatPost = (row, currentUserId = null) => {
  const likes = db.prepare('SELECT COUNT(*) as c FROM post_likes WHERE post_id = ?').get(row.id)?.c || 0;
  const commentsCount = db.prepare('SELECT COUNT(*) as c FROM comments WHERE post_id = ?').get(row.id)?.c || 0;
  const isLikedByMe = currentUserId
    ? Boolean(db.prepare('SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?').get(row.id, currentUserId))
    : false;
  const isBookmarkedByMe = currentUserId
    ? Boolean(db.prepare('SELECT 1 FROM post_bookmarks WHERE post_id = ? AND user_id = ?').get(row.id, currentUserId))
    : false;
  const comments = db
    .prepare(
      `SELECT c.id, c.content, c.created_at, u.name as author_name, u.username as author_username, u.avatar as author_avatar
       FROM comments c JOIN users u ON u.id = c.author_id
       WHERE c.post_id = ? ORDER BY c.created_at ASC`
    )
    .all(row.id);

  return {
    id: row.id,
    type: row.type,
    title: row.title || undefined,
    subtitle: row.subtitle || undefined,
    content: row.content,
    genre: row.genre || 'Literary',
    coverImage: row.cover_image || undefined,
    readTime: row.read_time || '2 min read',
    timestamp: new Date(row.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    createdAt: row.created_at,
    author: {
      id: row.author_id,
      name: row.author_name,
      username: row.author_username,
      role: row.author_role,
      avatar: row.author_avatar,
      isVerified: Boolean(row.author_verified),
    },
    stats: {
      likes,
      comments: commentsCount,
      reposts: 0,
    },
    isLikedByMe,
    isBookmarkedByMe,
    comments,
  };
};

// ── Health ────────────────────────────────────────────────────────────────────
app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok', service: 'KalamVerse API' });
});

// ── Auth & Email OTP Routes ───────────────────────────────────────────────────
app.post('/api/v1/auth/send-otp', async (req, res) => {
  try {
    const { email, mode = 'login' } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const cleanEmail = email.trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);

    if (mode === 'login' && !existing) {
      return res.status(404).json({ error: 'No account found with this email. Please create an account first.' });
    }
    if (mode === 'register' && existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const codeHash = await bcrypt.hash(otp, 8);
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes

    db.prepare(
      `INSERT INTO otp_codes (email, code_hash, purpose, expires_at, attempts)
       VALUES (?, ?, ?, ?, 0)
       ON CONFLICT(email) DO UPDATE SET code_hash = excluded.code_hash, purpose = excluded.purpose, expires_at = excluded.expires_at, attempts = 0`
    ).run(cleanEmail, codeHash, mode, expiresAt);

    await sendOtpEmail(cleanEmail, otp, mode);
    res.json({ ok: true, message: `Verification OTP sent to ${cleanEmail}` });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to send OTP email.' });
  }
});

app.post('/api/v1/auth/verify-otp-login', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required.' });
    const cleanEmail = email.trim().toLowerCase();

    const check = await verifyStoredOtp(cleanEmail, otp);
    if (!check.ok) return res.status(check.status).json({ error: check.error });

    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
    if (!userRow) return res.status(404).json({ error: 'Account not found.' });

    if (!userRow.is_verified) {
      db.prepare('UPDATE users SET is_verified = 1 WHERE id = ?').run(userRow.id);
      userRow.is_verified = 1;
    }

    res.json({ user: sanitizeUser(userRow), token: signToken(userRow) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'OTP verification failed.' });
  }
});

app.post('/api/v1/auth/register', async (req, res) => {
  try {
    const { name, username, email, password, otp, type = 'author', bio = '', location = '', website = '' } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }
    const cleanEmail = email.trim().toLowerCase();

    const otpCheck = await verifyStoredOtp(cleanEmail, otp);
    if (!otpCheck.ok) return res.status(otpCheck.status).json({ error: otpCheck.error });

    const cleanName = name.trim();
    const rawHandle = (username || cleanName).trim().replace(/\s+/g, '').toLowerCase();
    const cleanUsername = rawHandle.startsWith('@') ? rawHandle : `@${rawHandle}`;

    const existing = db.prepare('SELECT id FROM users WHERE email = ? OR username = ?').get(cleanEmail, cleanUsername);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email or username already exists.' });
    }

    const id = `usr_${crypto.randomUUID()}`;
    const passwordHash = await bcrypt.hash(password, 10);
    const role = type === 'publisher' ? 'Independent Publishing Imprint' : 'Author & Literary Creator';
    const avatar = cleanName.charAt(0).toUpperCase();
    const joinedDate = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    db.prepare(
      `INSERT INTO users (id, email, password_hash, name, username, role, type, bio, avatar, location, website, is_verified, joined_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`
    ).run(id, cleanEmail, passwordHash, cleanName, cleanUsername, role, type, bio.trim(), avatar, location.trim(), website.trim(), joinedDate);

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    res.status(201).json({ user: sanitizeUser(userRow), token: signToken(userRow) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Registration failed.' });
  }
});

app.post('/api/v1/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
    if (!userRow) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    res.json({ user: sanitizeUser(userRow), token: signToken(userRow) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Login failed.' });
  }
});

app.get('/api/v1/auth/me', requireAuth, (req, res) => {
  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.sub);
  if (!userRow) return res.status(404).json({ error: 'User not found.' });
  res.json({ user: sanitizeUser(userRow) });
});

app.patch('/api/v1/auth/profile', requireAuth, (req, res) => {
  const { name, bio, location, website, role } = req.body;
  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.sub);
  if (!current) return res.status(404).json({ error: 'User not found.' });

  const nextName = (name ?? current.name).trim();
  const nextAvatar = nextName.charAt(0).toUpperCase() || current.avatar;
  db.prepare(
    `UPDATE users SET name = ?, avatar = ?, bio = ?, location = ?, website = ?, role = ? WHERE id = ?`
  ).run(
    nextName,
    nextAvatar,
    (bio ?? current.bio).trim(),
    (location ?? current.location).trim(),
    (website ?? current.website).trim(),
    (role ?? current.role).trim(),
    req.user.sub
  );

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.sub);
  res.json({ user: sanitizeUser(updated) });
});

// ── Posts Routes ──────────────────────────────────────────────────────────────
app.get('/api/v1/posts', optionalAuth, (req, res) => {
  const { type = 'all' } = req.query;
  let query = `
    SELECT p.*, u.name as author_name, u.username as author_username, u.role as author_role,
           u.avatar as author_avatar, u.is_verified as author_verified
    FROM posts p
    JOIN users u ON u.id = p.author_id
  `;
  const params = [];
  if (type && type !== 'all' && type !== 'trending') {
    query += ' WHERE p.type = ?';
    params.push(type);
  }
  query += ' ORDER BY p.created_at DESC';

  const rows = db.prepare(query).all(...params);
  let posts = rows.map((r) => formatPost(r, req.user?.sub || null));
  if (type === 'trending') {
    posts = posts.sort((a, b) => b.stats.likes - a.stats.likes);
  }
  res.json({ posts });
});

app.post('/api/v1/posts', requireAuth, (req, res) => {
  const { type = 'poem', title = '', subtitle = '', content, genre = 'Literary', coverImage = '' } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Post content is required.' });
  }
  const id = `post_${crypto.randomUUID()}`;
  const wordCount = content.trim().split(/\s+/).length;
  const readTime = type === 'poem' ? '1 min read' : `${Math.max(1, Math.ceil(wordCount / 180))} min read`;

  db.prepare(
    `INSERT INTO posts (id, author_id, type, title, subtitle, content, genre, cover_image, read_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, req.user.sub, type, title.trim(), subtitle.trim(), content.trim(), genre.trim(), coverImage.trim(), readTime);

  const row = db
    .prepare(
      `SELECT p.*, u.name as author_name, u.username as author_username, u.role as author_role,
              u.avatar as author_avatar, u.is_verified as author_verified
       FROM posts p JOIN users u ON u.id = p.author_id WHERE p.id = ?`
    )
    .get(id);

  res.status(201).json({ post: formatPost(row, req.user.sub) });
});

app.delete('/api/v1/posts/:id', requireAuth, (req, res) => {
  const post = db.prepare('SELECT author_id FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });
  if (post.author_id !== req.user.sub) return res.status(403).json({ error: 'You can only delete your own posts.' });

  db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
  res.json({ deleted: true, id: req.params.id });
});

app.post('/api/v1/posts/:id/like', requireAuth, (req, res) => {
  const post = db.prepare('SELECT id, author_id FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });

  const exists = db.prepare('SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?').get(post.id, req.user.sub);
  if (exists) {
    db.prepare('DELETE FROM post_likes WHERE post_id = ? AND user_id = ?').run(post.id, req.user.sub);
  } else {
    db.prepare('INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)').run(post.id, req.user.sub);
    if (post.author_id !== req.user.sub) {
      const actor = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.sub);
      db.prepare('INSERT INTO notifications (id, user_id, actor_id, type, message) VALUES (?, ?, ?, ?, ?)').run(
        `notif_${crypto.randomUUID()}`,
        post.author_id,
        req.user.sub,
        'like',
        `${actor?.name || 'Someone'} appreciated your work.`
      );
    }
  }
  const likes = db.prepare('SELECT COUNT(*) as c FROM post_likes WHERE post_id = ?').get(post.id)?.c || 0;
  res.json({ liked: !exists, likes });
});

app.post('/api/v1/posts/:id/bookmark', requireAuth, (req, res) => {
  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });

  const exists = db.prepare('SELECT 1 FROM post_bookmarks WHERE post_id = ? AND user_id = ?').get(post.id, req.user.sub);
  if (exists) {
    db.prepare('DELETE FROM post_bookmarks WHERE post_id = ? AND user_id = ?').run(post.id, req.user.sub);
  } else {
    db.prepare('INSERT INTO post_bookmarks (post_id, user_id) VALUES (?, ?)').run(post.id, req.user.sub);
  }
  res.json({ bookmarked: !exists });
});

app.post('/api/v1/posts/:id/comments', requireAuth, (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) return res.status(400).json({ error: 'Comment cannot be empty.' });
  const post = db.prepare('SELECT id, author_id FROM posts WHERE id = ?').get(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found.' });

  const id = `cmt_${crypto.randomUUID()}`;
  db.prepare('INSERT INTO comments (id, post_id, author_id, content) VALUES (?, ?, ?, ?)').run(
    id,
    post.id,
    req.user.sub,
    content.trim()
  );

  if (post.author_id !== req.user.sub) {
    const actor = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.sub);
    db.prepare('INSERT INTO notifications (id, user_id, actor_id, type, message) VALUES (?, ?, ?, ?, ?)').run(
      `notif_${crypto.randomUUID()}`,
      post.author_id,
      req.user.sub,
      'comment',
      `${actor?.name || 'Someone'} commented on your work.`
    );
  }

  const comment = db
    .prepare(
      `SELECT c.id, c.content, c.created_at, u.name as author_name, u.username as author_username, u.avatar as author_avatar
       FROM comments c JOIN users u ON u.id = c.author_id WHERE c.id = ?`
    )
    .get(id);
  res.status(201).json({ comment });
});

// ── Community / Users / Explore ───────────────────────────────────────────────
app.get('/api/v1/users/suggested', optionalAuth, (req, res) => {
  const currentId = req.user?.sub || '';
  const rows = db.prepare('SELECT * FROM users WHERE id != ? ORDER BY created_at DESC LIMIT 8').all(currentId);
  res.json({ users: rows.map(sanitizeUser) });
});

// ── VerseConnect (Publishers) ─────────────────────────────────────────────────
app.get('/api/v1/verse-connect/publishers', optionalAuth, (_req, res) => {
  const rows = db.prepare("SELECT * FROM users WHERE type = 'publisher' ORDER BY created_at DESC").all();
  res.json({ publishers: rows.map(sanitizeUser) });
});

app.post('/api/v1/verse-connect/swipe', requireAuth, (req, res) => {
  const { publisherId, direction } = req.body;
  if (!publisherId || !['left', 'right'].includes(direction)) {
    return res.status(400).json({ error: 'Valid publisherId and direction (left|right) are required.' });
  }
  db.prepare(
    `INSERT INTO verse_swipes (author_id, publisher_id, direction) VALUES (?, ?, ?)
     ON CONFLICT(author_id, publisher_id) DO UPDATE SET direction = excluded.direction`
  ).run(req.user.sub, publisherId, direction);

  if (direction === 'right') {
    const actor = db.prepare('SELECT name FROM users WHERE id = ?').get(req.user.sub);
    db.prepare('INSERT INTO notifications (id, user_id, actor_id, type, message) VALUES (?, ?, ?, ?, ?)').run(
      `notif_${crypto.randomUUID()}`,
      publisherId,
      req.user.sub,
      'match',
      `${actor?.name || 'An author'} pitched their manuscript to you.`
    );
  }
  res.json({ matched: direction === 'right' });
});

// ── Messages & Notifications ──────────────────────────────────────────────────
app.get('/api/v1/messages', requireAuth, (req, res) => {
  const userId = req.user.sub;
  const partners = db
    .prepare(
      `SELECT DISTINCT u.id, u.name, u.username, u.role, u.avatar, u.is_verified
       FROM users u
       WHERE u.id != ?`
    )
    .all(userId);

  const conversations = partners.map((partner) => {
    const msgs = db
      .prepare(
        `SELECT id, sender_id, receiver_id, content, created_at
         FROM messages
         WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
         ORDER BY created_at ASC`
      )
      .all(userId, partner.id, partner.id, userId);

    return {
      partner: {
        id: partner.id,
        name: partner.name,
        username: partner.username,
        role: partner.role,
        avatar: partner.avatar,
        isVerified: Boolean(partner.is_verified),
      },
      messages: msgs.map((m) => ({
        id: m.id,
        sender: m.sender_id === userId ? 'me' : 'them',
        text: m.content,
        time: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      })),
    };
  });

  res.json({ conversations });
});

app.post('/api/v1/messages', requireAuth, (req, res) => {
  const { receiverId, content } = req.body;
  if (!receiverId || !content || !content.trim()) {
    return res.status(400).json({ error: 'Receiver and message content are required.' });
  }
  const id = `msg_${crypto.randomUUID()}`;
  db.prepare('INSERT INTO messages (id, sender_id, receiver_id, content) VALUES (?, ?, ?, ?)').run(
    id,
    req.user.sub,
    receiverId,
    content.trim()
  );
  res.status(201).json({
    message: {
      id,
      sender: 'me',
      text: content.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  });
});

app.get('/api/v1/notifications', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT id, type, message, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50')
    .all(req.user.sub);
  res.json({
    notifications: rows.map((n) => ({
      id: n.id,
      type: n.type,
      message: n.message,
      read: Boolean(n.is_read),
      time: new Date(n.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    })),
  });
});

app.post('/api/v1/notifications/read', requireAuth, (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(req.user.sub);
  res.json({ ok: true });
});

// ── Serve Built Frontend in Production ────────────────────────────────────────
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`KalamVerse API running on http://localhost:${PORT}/api/v1`);
});

