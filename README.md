# CasaClean

Full-stack home cleaning booking platform.

- **Frontend:** React + Vite (GitHub Pages)
- **Backend:** Node.js + Express (Fly.io)
- **Database:** MongoDB Atlas

## Features

- Customer registration and login
- Browse cleaning services (Standard, Deep, Move-In/Out)
- Book cleanings with date, time, and address
- Cleaner dashboard for assigned jobs
- Admin dashboard to assign cleaners and manage staff

## Local development

### 1. Backend

```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB Atlas URI and JWT secret
npm install
npm start
```

API runs at `http://localhost:3000`

### 2. Frontend

```bash
cd client
npm install
npm run dev
```

App runs at `http://localhost:5173` (proxies `/api` to the backend)

### 3. Default admin (optional)

Set in `server/.env`:

```
ADMIN_EMAIL=admin@casaclean.com
ADMIN_PASSWORD=your_secure_password
```

Admin is created automatically on first server start.

## Deploy backend (Fly.io)

1. Install [Fly CLI](https://fly.io/docs/hands-on/install-flyctl/)
2. From `server/`:

```bash
fly launch --no-deploy
fly secrets set MONGO_URI="your_atlas_uri" JWT_SECRET="long_random_secret" CLIENT_URL="https://YOUR_USER.github.io/YOUR_REPO"
fly deploy
```

3. In GitHub repo **Settings → Secrets**, add `FLY_API_TOKEN` for CI deploys.

4. In Atlas **Network Access**, allow `0.0.0.0/0` (Fly.io uses dynamic IPs) or use Atlas private link.

## Deploy frontend (GitHub Pages)

1. Push this repo to GitHub
2. **Settings → Pages → Build and deployment → Source:** GitHub Actions
3. **Settings → Secrets and variables → Actions → Variables**, add:
   - `VITE_API_URL` = your Fly.io URL (e.g. `https://casaclean-api.fly.dev`)
4. Push to `main` — the workflow builds and deploys automatically

Your site will be at: `https://YOUR_USER.github.io/YOUR_REPO/`

5. Set `CLIENT_URL` on Fly.io to that same GitHub Pages URL (for CORS).

## API endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/health` | No | Health check |
| POST | `/api/auth/register` | No | Create customer account |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/services` | No | List services |
| GET | `/api/bookings` | Yes | List bookings (role-based) |
| POST | `/api/bookings` | Customer | Create booking |
| PATCH | `/api/bookings/:id/status` | Yes | Update status |
| PATCH | `/api/bookings/:id/assign` | Admin | Assign cleaner |
| POST | `/api/auth/staff` | Admin | Create cleaner/admin |
| GET | `/api/auth/users` | Admin | List users |

## Project structure

```
├── client/          React frontend (Vite)
├── server/          Express API
│   ├── config/      Database connection
│   ├── controller/  Route handlers
│   ├── middleware/  Auth middleware
│   ├── models/      MongoDB models
│   └── routers/     API routes
└── .github/         CI/CD workflows
```
