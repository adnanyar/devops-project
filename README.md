# DevOps Project

Full-stack demo with a **Next.js** frontend, **FastAPI** backend, and **PostgreSQL** database.

Each service is **independent** and can be deployed on its own instance.

## Architecture

| Service  | Tech                 | Port | Deploy folder |
|----------|----------------------|------|---------------|
| Database | PostgreSQL 16        | 5432 | `db/`         |
| Backend  | FastAPI + SQLAlchemy | 8000 | `backend/`    |
| Frontend | Next.js (App Router) | 3000 | `frontend/`   |

```text
[ Frontend instance ]  --->  [ Backend instance ]  --->  [ DB instance ]
   NEXT_PUBLIC_API_URL          DATABASE_URL
                                CORS_ORIGINS
```

## Project structure

```text
.
├── db/                      # Database instance
│   ├── docker-compose.yml
│   └── .env.example
├── backend/                 # API instance
│   ├── app/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── .env.example
├── frontend/                # UI instance
│   ├── src/
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── .env.example
├── docker-compose.local.yml # Optional: all services on one machine
└── README.md
```

## Deploy on separate instances

### 1. Database instance

```bash
cd db
cp .env.example .env   # set a strong POSTGRES_PASSWORD
docker compose --env-file .env up -d
```

Expose port `5432` only to the backend instance (firewall / private network).

### 2. Backend instance

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@DB_INSTANCE_IP:5432/devops_db
CORS_ORIGINS=http://FRONTEND_INSTANCE_IP:3000
BACKEND_PORT=8000
```

Then:

```bash
docker compose --env-file .env up --build -d
```

Health check: `http://BACKEND_INSTANCE_IP:8000/health`

### 3. Frontend instance

```bash
cd frontend
cp .env.example .env
```

Edit `.env`:

```env
NEXT_PUBLIC_API_URL=http://BACKEND_INSTANCE_IP:8000
FRONTEND_PORT=3000
```

Then:

```bash
docker compose --env-file .env up --build -d
```

App: `http://FRONTEND_INSTANCE_IP:3000`

> `NEXT_PUBLIC_API_URL` is baked in at **build** time. After changing it, rebuild:  
> `docker compose --env-file .env up --build -d`

## Local all-in-one (optional)

For quick testing on a single machine:

```bash
docker compose -f docker-compose.local.yml up --build
```

## Local development (without Docker for apps)

### Database

```bash
cd db
cp .env.example .env
docker compose --env-file .env up -d
```

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS / Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # DATABASE_URL -> localhost
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## API overview

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | App + database health |
| GET | `/api/items` | List items |
| POST | `/api/items` | Create item |
| GET | `/api/items/{id}` | Get item |
| PATCH | `/api/items/{id}` | Update item |
| DELETE | `/api/items/{id}` | Delete item |

## Environment variables

### Database (`db/.env`)

| Variable | Description |
|----------|-------------|
| `POSTGRES_USER` | DB user |
| `POSTGRES_PASSWORD` | DB password |
| `POSTGRES_DB` | Database name |
| `POSTGRES_PORT` | Host port |

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Full Postgres URL (points at DB instance) |
| `CORS_ORIGINS` | Allowed frontend origin(s), comma-separated |
| `BACKEND_PORT` | Host port |

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend public base URL |
| `FRONTEND_PORT` | Host port |

## CI/CD (GitHub Actions)

Each service has its own workflow under `.github/workflows/`:

| Workflow | Triggers on changes in | What it does |
|----------|------------------------|--------------|
| `backend-ci-cd.yml` | `backend/` | CI build → push image to GHCR → optional SSH deploy |
| `frontend-ci-cd.yml` | `frontend/` | CI build → push image to GHCR → optional SSH deploy |
| `db-ci-cd.yml` | `db/` | Validate compose → optional SSH deploy |

### Pipeline flow

```text
PR / push to main (path-filtered)
        │
        ▼
   CI: lint / build / validate
        │
        ▼  (main only)
   Publish Docker image → GitHub Container Registry (GHCR)
        │
        ▼  (only if ENABLE_DEPLOY=true)
   SSH into that service's instance → pull & restart
```

### One-time GitHub setup

**Repository variables** (Settings → Secrets and variables → Actions → Variables):

| Variable | Example | Purpose |
|----------|---------|---------|
| `ENABLE_DEPLOY` | `true` | Turn on SSH deploy jobs |
| `NEXT_PUBLIC_API_URL` | `http://BACKEND_IP:8000` | Frontend build-time API URL |

**Repository secrets** (Settings → Secrets and variables → Actions → Secrets):

| Secret | Used by |
|--------|---------|
| `BACKEND_HOST` | Backend deploy |
| `BACKEND_USER` | Backend deploy |
| `BACKEND_SSH_KEY` | Backend deploy (private key) |
| `FRONTEND_HOST` | Frontend deploy |
| `FRONTEND_USER` | Frontend deploy |
| `FRONTEND_SSH_KEY` | Frontend deploy |
| `DB_HOST` | Database deploy |
| `DB_USER` | Database deploy |
| `DB_SSH_KEY` | Database deploy |

### One-time setup on each instance

Docker must be installed. Create env files once (not in git):

**DB instance** — `~/devops-db/.env`

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=strong-password
POSTGRES_DB=devops_db
POSTGRES_PORT=5432
```

**Backend instance** — `~/devops-backend/.env`

```env
DATABASE_URL=postgresql://postgres:strong-password@DB_IP:5432/devops_db
CORS_ORIGINS=http://FRONTEND_IP:3000
BACKEND_PORT=8000
```

**Frontend instance** — usually no secrets required beyond the image.

Make GHCR packages public (or use a PAT with `read:packages` on the servers) so instances can pull images.

### Without deploy (CI only)

Leave `ENABLE_DEPLOY` unset. Workflows still build and push images on every `main` change; you can pull them manually on each instance.

## License

MIT
