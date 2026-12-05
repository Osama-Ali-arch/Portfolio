# Portfolio Platform

A full-stack portfolio system with three applications: a cinematic public portfolio site, an admin panel for content management, and an Express/MongoDB API backend.

## Architecture

```
Portfolio/
├── backend/              # Express API + MongoDB (port 5000)
├── portfolio-fe/         # Public portfolio site (port 5173)
└── admin-portfolio-fe/   # Admin dashboard (port 5174)
```

The admin panel manages the profile, projects, services, skills, social links, public color palette, and Journey timeline. The public portfolio presents that content alongside an interactive Three.js scene and project galleries. It serves an HTML introduction and a static sculpture so visitors can read the site before the API and 3D scene load.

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

### Sync CV content

Run `npm run sync:cv` from `backend` to apply the CV profile, projects, and skills. Set `CV_CONTACT_EMAIL` when creating a profile or replacing the sample contact address. The sync preserves existing media on matching projects and replaces known sample projects with CV projects.

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/health` | Public | Health check |
| GET | `/api/portfolio` | Public | All portfolio data and published site settings |
| GET/PATCH | `/api/site-settings` | Admin | Read or publish the palette and Journey content |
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
   - **Site settings** — Choose a portfolio palette or edit and reorder Journey milestones
   - **Social Links** — GitHub, LinkedIn, etc.
4. Reload the public site to see saved Journey and palette changes.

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
├── scroll/          # Legacy scroll utilities
├── sections/        # Page sections
├── components/      # UI components
└── styles/          # Theme + cinematic CSS

admin-portfolio-fe/src/
├── api/             # Axios client + endpoints
├── pages/           # Admin CRUD pages
├── layouts/         # Admin shell
└── components/      # ImageUpload, etc.
```

## Production

Build and deploy `portfolio-fe` and `admin-portfolio-fe` as separate Vercel projects. Use `npm run build` and publish each project's `dist` directory. Set `VITE_API_BASE_URL` to the HTTPS API URL in both Vercel projects and set `VITE_PUBLIC_SITE_URL` to the portfolio URL in the admin project.

Deploy the backend to Render with its production settings and MongoDB connection configured. Include both frontend origins in `ALLOWED_ORIGIN`. Check `/api/health` and confirm that the portfolio can read `/api/portfolio` from its production domain.

Set `PORTFOLIO_PRERENDER_API=1` in the public project to include the current published data in search-engine HTML at build time. Rebuild after major Journey edits to refresh that HTML. Visitors also receive current data from the API on load.

After deploying the public site, confirm that `/robots.txt` and `/sitemap.xml` return 200. In Google Search Console, inspect the canonical homepage and submit the sitemap. Use the Search results report for queries, impressions, landing pages, and average position.

### Google Search reporting

The **Google Search** page is available to signed-in admins. Verify the public site's URL-prefix property in Google Search Console and enable the Search Console API in a Google Cloud project. Grant a Google Cloud service account read access to that Search Console property, then set these backend environment variables:

- `SEARCH_CONSOLE_PROPERTY` is the exact verified property identifier. It defaults to `https://osama-portfolio-eight.vercel.app/`.
- `SEARCH_CONSOLE_CLIENT_EMAIL` is the service account email.
- `SEARCH_CONSOLE_PRIVATE_KEY` is the service account private key. Keep it in the backend's environment. Both multiline PEM and PEM with escaped newlines are supported.

The API uses the Search Console read-only scope. The admin report groups web results by keyword and landing page and displays Google's finalized metrics.

## Screenshots

_Screenshots coming soon._

## Future Improvements

- Cloudinary image CDN
- Contact form with email
- Analytics integration
- Docker Compose setup
