# KalamVerse — Full-Stack Literary Social & Publishing Platform

KalamVerse is a full-stack web application connecting authors, poets, and independent publishers. Users can verify their email via real 6-digit SMTP OTP, publish poems, stories, and thoughts, interact through likes, comments, and bookmarks, pitch manuscripts on **VerseConnect**, and message other creators directly.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS, Zustand, Framer Motion, React Router v7, Lucide Icons |
| **Backend** | Node.js, Express 5, REST API (`/api/v1`) |
| **Database** | SQLite (`node:sqlite` with WAL mode & foreign-key constraints) |
| **Authentication** | JWT (`jsonwebtoken`), `bcryptjs` password & OTP hashing, real Email OTP via `nodemailer` |

---

## Key Features

- **Real Email OTP Registration & JWT Sign-In:**
  - Account creation sends a cryptographically generated 6-digit OTP (`crypto.randomInt`) to the user's real email via SMTP (`nodemailer`), stored as a bcrypt hash with 10-minute expiry and attempt limiting.
  - Sign-in authenticates via email + password and issues a 7-day JWT.
- **Full CRUD Literary Feed:**
  - Create poems, stories, and thoughts via quick compose or the Kalam Studio modal.
  - Persistent likes, bookmarks, comments, and owner post deletion backed by SQLite.
- **Author & Publisher Profiles:**
  - Editable profile (display name, role, bio, location, website) persisted via `PATCH /api/v1/auth/profile`.
- **VerseConnect (Publisher Pitching):**
  - Authors can browse registered publisher imprints and pitch manuscripts, generating real-time notifications.
- **Direct Messaging & Notifications:**
  - Persistent 1-on-1 conversations between registered users and activity notifications for likes, comments, and pitches.
- **Multi-Theme Design System:**
  - 5 CSS-variable-driven themes (`GitHub Dark`, `Oceanic Navy`, `Warm Espresso`, `Forest Pine`, `Pure Daylight`) persisted in `localStorage`.

---

## Project Structure

```text
KalamVerse/
├── server/
│   ├── db.js          # SQLite schema & connection (users, otp_codes, posts, likes, comments, messages, notifications)
│   ├── mailer.js      # Nodemailer SMTP transporter & HTML OTP email template
│   └── index.js       # Express REST API (/api/v1/*)
├── src/
│   ├── api/client.js  # Typed fetch wrapper with JWT bearer token injection
│   ├── store/         # Zustand stores (useAuthStore, usePostStore, useThemeStore)
│   ├── components/    # AuthModal, FeedPost, CreatePost, StoryReaderModal, WriteModal, Layout
│   └── pages/         # Landing, Home, Explore, VerseConnect, Messages, Notifications, Profile
├── .env.example       # Environment variable template
└── package.json
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and add your SMTP credentials (e.g., Gmail + 16-character Google App Password):
   ```env
   PORT=5000
   JWT_SECRET=your-secret-key
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-char-app-password
   ```
3. **Run Backend & Frontend (in two terminals):**
   ```bash
   npm run server   # Starts Express API at http://localhost:5000/api/v1
   npm run dev      # Starts Vite dev server at http://localhost:5173
   ```
