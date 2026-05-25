# Backend (Express + MongoDB)

API server for Team Task Manager. Runs on **port 5002**.

## Setup

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and set your MongoDB URI and JWT secret.

## Run

```bash
npm run dev
```

Server: http://localhost:5002  
Health check: http://localhost:5002/api/health

## Production

```bash
# Build frontend first (from project root)
cd ../frontend && npm run build

# Then start backend
cd ../backend
set NODE_ENV=production
npm start
```

Serves the React app from `frontend/dist` when `NODE_ENV=production`.
