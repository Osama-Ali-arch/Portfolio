# Portfolio Platform

A full-stack portfolio system with three applications: a cinematic public portfolio site, an admin panel for content management, and an Express/MongoDB API backend.

## Architecture

```
Portfolio/
├── backend/              # Express API + MongoDB (port 5000)
├── portfolio-fe/         # Public portfolio site (port 5173)
└── admin-portfolio-fe/   # Admin dashboard (port 5174)
```

The admin panel manages all portfolio content (profile, projects, skills, education, social links). The public site fetches data via REST API and displays it with scroll-driven WebGL animations inspired by [Active Theory](https://activetheory.net/work).

## Features

- **Admin Panel** — Full CRUD for profile, projects, skills, education, and social links
- **Image Uploads** — Local file storage via Multer (`/uploads`)
- **JWT Authentication** — Secure admin login
- **Cinematic Portfolio** — Three.js particles, GSAP scroll animations, Lenis smooth scroll
- **Shader Image Reveals** — Project cards animate on scroll
- **Dark / Light Mode** — Theme toggle with CSS variables
- **Responsive Design** — Mobile WebGL fallback with CSS gradients

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Backend | Node.js, Express 5, TypeScript, Mongoose, JWT, Multer, Zod |
| Public Frontend | React 19, Vite, Three.js, R3F, GSAP, Lenis, TanStack Query |
| Admin Frontend | React 19, Vite, Ant Design 6, React Hook Form, TanStack Query |
| Database | MongoDB |

## Prerequisites

- Node.js 20+
- MongoDB 7+ running locally (`mongodb://localhost:27017`)
- npm

## Environment Variables

### Backend (`backend/.env`)

```env
PORT=5000
mongodb_uri=mongodb://localhost:27017/portfolio
ALLOWED_ORIGIN=http://localhost:5173,http://localhost:5174
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password
JWT_SECRET=change-this-to-a-long-random-string
JWT_EXPIRES_IN=24h
```

### Portfolio Frontend (`portfolio-fe/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Admin Frontend (`admin-portfolio-fe/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Copy from `.env.example` files in each directory.

## Installation

```bash
# Backend
cd backend
npm install

# Portfolio frontend
cd ../portfolio-fe
npm install

# Admin panel
cd ../admin-portfolio-fe
npm install
```

## Running Locally

Open four terminals:

```bash
# Terminal 1 — Ensure MongoDB is running on localhost:27017

# Terminal 2 — Backend API
cd backend
npm run dev

# Terminal 3 — Public portfolio
cd portfolio-fe
npm run dev

# Terminal 4 — Admin panel
cd admin-portfolio-fe
npm run dev
```

**URLs:**
- Portfolio: http://localhost:5173
- Admin: http://localhost:5174
- API: http://localhost:5000/api

### Seed Sample Data

```bash
cd backend
npm run seed
```

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | Public | Health check |
| GET | `/api/portfolio` | Public | All portfolio data |
| POST | `/api/auth/login` | Public | Admin login → JWT |
| GET | `/api/auth/me` | Admin | Verify session |
| GET/PUT | `/api/profile` | GET public / PUT admin | Profile singleton |
| GET/POST/PUT/DELETE | `/api/projects` | GET public / rest admin | Projects CRUD |
| GET/POST/PUT/DELETE | `/api/skills` | GET public / rest admin | Skills CRUD |
| GET/POST/PUT/DELETE | `/api/academia` | GET public / rest admin | Education CRUD |
| GET/POST/PUT/DELETE | `/api/social` | GET public / rest admin | Social links CRUD |
| POST | `/api/upload` | Admin | Single file upload |
| POST | `/api/upload/multiple` | Admin | Multi file upload |
| GET | `/uploads/*` | Public | Static uploaded files |

## Admin Usage

1. Open http://localhost:5174
2. Login with credentials from `backend/.env`
3. Use the sidebar to manage:
   - **Profile** — Name, bio, image, contact info
   - **Projects** — Add/edit projects with thumbnails and tech tags
   - **Skills** — Skill levels by category
   - **Education** — Academic history
   - **Social Links** — GitHub, LinkedIn, etc.
4. Changes appear on the public site immediately

## Project Structure

```
backend/src/
├── config/          # env, database
├── controllers/     # route handlers
├── middleware/      # auth, upload, errors
├── model/           # Mongoose schemas
├── routes/          # API routes
├── scripts/         # seed script
└── validators/      # Zod schemas

portfolio-fe/src/
├── canvas/          # Three.js WebGL scene
├── scroll/          # Lenis + GSAP scroll engine
├── sections/        # Page sections
├── components/      # UI components
└── styles/          # Theme + cinematic CSS

admin-portfolio-fe/src/
├── api/             # Axios client + endpoints
├── pages/           # Admin CRUD pages
├── layouts/         # Admin shell
└── components/      # ImageUpload, etc.
```

## Screenshots

_Screenshots coming soon._

## Future Improvements

- Cloud deployment (Vercel + Render + MongoDB Atlas)
- Cloudinary image CDN
- Contact form with email
- Analytics integration
- Docker Compose setup
