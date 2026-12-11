# DevOps Project

Full-stack demo with a **Next.js** frontend, **FastAPI** backend, and **PostgreSQL** database. Includes local development setup and a Docker Compose stack.

## Architecture

| Service  | Tech              | Port |
|----------|-------------------|------|
| Frontend | Next.js (App Router) | 3000 |
| Backend  | FastAPI + SQLAlchemy | 8000 |
| Database | PostgreSQL 16     | 5432 |

The frontend calls the backend REST API (`/health`, `/api/items`). The backend persists items in PostgreSQL.

## Project structure

```text
.
├── backend/           # FastAPI application
│   ├── app/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/          # Next.js application
│   ├── src/
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Prerequisites

- Node.js 22+
- Python 3.13+
- Docker & Docker Compose
- Git

## Local development

### 1. Start PostgreSQL

```bash
docker compose up -d db
```

### 2. Backend

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # or: cp .env.example .env
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs: http://localhost:8000/docs

### 3. Frontend

```bash
cd frontend
copy .env.example .env.local   # or: cp .env.example .env.local
npm install
npm run dev
```

App: http://localhost:3000

## Docker Compose (full stack)

Build and run everything:

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- Health: http://localhost:8000/health

Stop:

```bash
docker compose down
```

Remove DB volume as well:

```bash
docker compose down -v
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

### Backend

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/devops_db` | SQLAlchemy DB URL |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated allowed origins |

### Frontend

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend base URL |

## License

MIT
