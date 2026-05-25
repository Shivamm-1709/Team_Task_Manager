# Team Task Manager (Full-Stack MERN)

A full-stack web application for teams to collaborate on projects, assign tasks, and track progress. Built with **MongoDB**, **Express**, **React**, and **Node.js**.

## Project Structure

```
TTM/
├── frontend/     # React app (Vite) — UI
├── backend/      # Express API — port 5002
├── package.json  # Root scripts (run both together)
└── README.md
```

## Quick Start

### Option A — Run both together (from project root)

```bash
npm run install:all
npm run dev
```

- **Frontend:** http://localhost:5173  
- **Backend:** http://localhost:5002  

### Option B — Run separately (easier to debug)

**Terminal 1 — Backend:**
```bash
cd backend
npm install
copy .env.example .env    # Windows (first time only)
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## Environment Setup

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5002
MONGODB_URI=mongodb://127.0.0.1:27017/team-task-manager
JWT_SECRET=your_super_secret_jwt_key_change_in_production
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Ensure **MongoDB** is running before starting the backend.

## Root Scripts

| Command | Description |
|---------|-------------|
| `npm run install:all` | Install dependencies in root, backend, and frontend |
| `npm run dev` | Start backend + frontend together |
| `npm run backend` | Start only backend |
| `npm run frontend` | Start only frontend |
| `npm run build` | Build frontend for production |
| `npm start` | Start backend in production mode (serves built frontend) |

## Features

- Authentication (signup/login with JWT)
- Role-Based Access Control (Admin & Member)
- Project & team management
- Task management with status tracking
- Dashboard with overdue tasks

## Deploy to Railway

1. Push code to GitHub.
2. Create a Railway project and connect the repo.
3. Add MongoDB (Railway plugin or Atlas).
4. Set variables: `MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` (your Railway URL).
5. Deploy — `nixpacks.toml` builds `frontend` and starts `backend`.

Health check: `GET /api/health`

## First User

The **first registered user** automatically becomes **Admin**.

> If you still see an empty `client/` folder from the old layout, close the IDE and delete that folder manually. Use **`frontend/`** and **`backend/`** only.
