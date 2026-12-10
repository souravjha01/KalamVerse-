# KalamVerse — Production Backend Architecture & Implementation Roadmap

This document outlines the complete architectural design and step-by-step implementation guide to build a robust, scalable, production-grade backend for **KalamVerse**.

---

## 1. Recommended Production Tech Stack

| Layer | Recommended Technology | Why Chosen |
|---|---|---|
| **Runtime & Language** | **Node.js with TypeScript** (or Express / NestJS) | Seamless TypeScript type sharing with React frontend, asynchronous I/O performance. |
| **Database** | **PostgreSQL (v15+)** | ACID compliance, JSONB support for flexible story metadata, relational integrity for publishers & royalties. |
| **ORM / Query Builder** | **Prisma ORM** | Type-safe queries, automated migrations, auto-generated TypeScript client. |
| **Authentication** | **JWT (JSON Web Tokens) + HTTP-only Cookies** + bcrypt | Stateless authentication with protection against XSS and CSRF. |
| **Real-time Engine** | **Socket.io** | Low-latency bi-directional sockets for live literary DMs and instantaneous match celebrations. |
| **Object / Media Storage** | **AWS S3** or **Cloudinary** | Secure storage for manuscript PDFs, manuscript excerpts, and high-resolution cover artwork. |
| **Caching & Queue** | **Redis (Upstash / Redis Labs)** | Caching trending stories, rate-limiting, and background email dispatching. |

---

## 2. Complete Database Schema (Prisma)

Save this schema inside your backend directory as `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  AUTHOR
  POET
  PUBLISHER
  EDITOR
  ADMIN
}

enum PostType {
  POEM
  STORY
  THOUGHT
  MANUSCRIPT
}

enum MatchStatus {
  PENDING
  ACCEPTED
  DECLINED
}

model User {
  id             String         @id @default(cuid())
  email          String         @unique
  passwordHash   String
  name           String
  username       String         @unique
  role           Role           @default(AUTHOR)
  bio            String?
  avatarUrl      String?
  location       String?
  website        String?
  isVerified     Boolean        @default(false)
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt

  // Relationships
  posts          Post[]
  bookmarks      Bookmark[]
  likes          Like[]
  sentMessages   Message[]      @relation("SentMessages")
  receivedMessages Message[]    @relation("ReceivedMessages")
  notifications  Notification[]
  publisherProfile PublisherProfile?
  matchesAsAuthor   VerseMatch[] @relation("AuthorMatches")
}

model PublisherProfile {
  id              String      @id @default(cuid())
  userId          String      @unique
  user            User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  imprintName     String
  imprintType     String      // Traditional, Hybrid, Digital-First
  seekingGenres   String[]    // Array of genre strings
  advanceRange    String?     // e.g. "$15K - $40K"
  acceptingQueries Boolean    @default(true)
  matches         VerseMatch[]
}

model Post {
  id           String        @id @default(cuid())
  authorId     String
  author       User          @relation(fields: [authorId], references: [id], onDelete: Cascade)
  type         PostType      @default(POEM)
  title        String?
  subtitle     String?
  content      String        @db.Text
  genre        String?
  coverImage   String?
  readTime     String?
  createdAt    DateTime      @default(now())
  updatedAt    DateTime      @updatedAt

  chapters     Chapter[]
  likes        Like[]
  bookmarks    Bookmark[]
  comments     Comment[]
}

model Chapter {
  id           String   @id @default(cuid())
  postId       String
  post         Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  chapterNumber Int
  title        String
  content      String   @db.Text
  createdAt    DateTime @default(now())
}

model VerseMatch {
  id          String           @id @default(cuid())
  authorId    String
  author      User             @relation("AuthorMatches", fields: [authorId], references: [id], onDelete: Cascade)
  publisherId String
  publisher   PublisherProfile @relation(fields: [publisherId], references: [id], onDelete: Cascade)
  status      MatchStatus      @default(PENDING)
  pitchNote   String?          @db.Text
  createdAt   DateTime         @default(now())

  @@unique([authorId, publisherId])
}

model Message {
  id             String    @id @default(cuid())
  senderId       String
  sender         User      @relation("SentMessages", fields: [senderId], references: [id], onDelete: Cascade)
  receiverId     String
  receiver       User      @relation("ReceivedMessages", fields: [receiverId], references: [id], onDelete: Cascade)
  content        String    @db.Text
  attachmentUrl  String?
  isRead         Boolean   @default(false)
  createdAt      DateTime  @default(now())
}

model Notification {
  id          String   @id @default(cuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  category    String   // match, editorial, mention, like
  title       String
  description String
  actionUrl   String?
  isRead      Boolean  @default(false)
  createdAt   DateTime @default(now())
}

model Like {
  id        String   @id @default(cuid())
  userId    String
  postId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, postId])
}

model Bookmark {
  id        String   @id @default(cuid())
  userId    String
  postId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())

  @@unique([userId, postId])
}

model Comment {
  id        String   @id @default(cuid())
  userId    String
  postId    String
  content   String   @db.Text
  createdAt DateTime @default(now())
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
}
```

---

## 3. Step-by-Step Implementation Roadmap

### Step 1: Create the Server Directory
Run the following in your terminal adjacent to or inside your project:

```bash
mkdir kalamverse-backend
cd kalamverse-backend
npm init -y
npm install express cors dotenv jsonwebtoken bcryptjs helmet morgan socket.io @prisma/client
npm install --save-dev typescript ts-node nodemon @types/node @types/express @types/cors @types/jsonwebtoken @types/bcryptjs prisma
npx tsc --init
```

### Step 2: Configure Environment (`.env`)
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://username:password@localhost:5432/kalamverse_db?schema=public"
JWT_SECRET="super_secret_kalamverse_cosmic_key_2026"
JWT_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:5173"
AWS_ACCESS_KEY_ID="your_aws_key"
AWS_SECRET_ACCESS_KEY="your_aws_secret"
AWS_S3_BUCKET_NAME="kalamverse-manuscripts"
```

### Step 3: Run Database Migrations
```bash
npx prisma migrate dev --name init_kalamverse_schema
npx prisma generate
```

### Step 4: Core Server File (`src/server.ts`)
```typescript
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import postRoutes from './routes/post.routes';
import matchRoutes from './routes/match.routes';
import messageRoutes from './routes/message.routes';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CORS_ORIGIN || '*' }
});

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/verse-connect', matchRoutes);
app.use('/api/v1/messages', messageRoutes);

// Real-time WebSocket handlers
io.on('connection', (socket) => {
  console.log('Client connected to KalamVerse live socket:', socket.id);

  socket.on('join_chat', (conversationId) => {
    socket.join(conversationId);
  });

  socket.on('send_message', (data) => {
    io.to(data.conversationId).emit('new_message', data);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🌌 KalamVerse Backend Engine running on port ${PORT}`);
});
```

### Step 5: Core Auth Controller (`src/controllers/auth.controller.ts`)
```typescript
import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const register = async (req: Request, res: Response) => {
  try {
    const { name, username, email, password, role, bio } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] }
    });

    if (existingUser) {
      return res.status(400).json({ error: 'Email or handle already registered.' });
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        name,
        username,
        email,
        passwordHash,
        role: role?.toUpperCase() || 'AUTHOR',
        bio
      }
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, username: user.username },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        bio: user.bio,
        isVerified: user.isVerified
      },
      token
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error during registration.' });
  }
};
```

---

## 4. Connecting the Frontend to the Backend

Create an API client in `src/api/client.js` on the frontend:

```javascript
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('kalamverse-token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

And in `.env.local` in `KalamVerse`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

---

## 5. Free / Affordable Production Deployment

1. **Database**: [Supabase](https://supabase.com) or [Neon.tech](https://neon.tech) (Free Serverless PostgreSQL).
2. **Backend Engine**: [Railway.app](https://railway.app) or [Render.com](https://render.com) (Deploy Node.js/Express with 1-click GitHub push).
3. **Frontend**: [Vercel](https://vercel.com) or [Netlify](https://netlify.com) (Instant zero-config deploy from this repo).
