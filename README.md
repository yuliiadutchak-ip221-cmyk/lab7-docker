# Lab 7 — cloud deployment quick guide

Simple Express + Postgres API prepared for deployment to Heroku / Render with Docker support, health checks, and a basic metrics endpoint.

## Environment variables

Copy `.env.example` to `.env` locally and fill in secrets:

- `PORT` (default `3000`)
- `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`
- `PGSSLMODE=require` (or set `PGSSL=true` for managed Postgres with TLS)

Never commit `.env`; use platform secrets in production.

## Run locally

```bash
npm install
npm run dev
# or production mode
npm start
```

## Docker

```bash
docker build -t lab7-books-api .
docker run -p 3000:3000 --env-file .env lab7-books-api
```

## Deploy to Render (Web Service)

1. Push code to GitHub.
2. Render → New → Web Service → pick the repo and branch.
3. Build command: `npm ci --omit=dev`; Start command: `node src/index.js`.
4. Add Environment Variables from `.env.example`.
5. Health Check Path: `/health`; Auto Deploy: On.

## Deploy to Heroku (buildpacks)

```bash
heroku login
heroku create your-app-name
heroku config:set PORT=3000 PGHOST=... PGPORT=... PGDATABASE=... PGUSER=... PGPASSWORD=... PGSSLMODE=require
git push heroku main
heroku open
heroku logs --tail
```

`Procfile` is included (`web: node src/index.js`).

## Endpoints for monitoring

- Health check: `GET /health` (also `/api/health`) → `{ "status": "ok", "time": 1733337600000 }`
- Basic metrics: `GET /metrics` → `app_up 1` (text/plain)

For uptime, point UptimeRobot/BetterStack to `/health`. For logs, use Heroku Logs / Render Logs or plug into CloudWatch if deploying to AWS.
