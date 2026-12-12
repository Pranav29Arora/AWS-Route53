# AWS Route 53 Management Console Clone

A production-quality clone of the **AWS Route 53 Management Console** built with **Next.js (App Router, TypeScript)**, **AWS Cloudscape Design System**, **TanStack Query**, **Python FastAPI**, **SQLAlchemy 2.0**, **Pydantic v2**, and **SQLite**.

## Architecture Overview

- **Frontend (`frontend/`)** — Port `3000`
  - Next.js App Router with strict TypeScript
  - AWS Cloudscape Design System (`@cloudscape-design/components`, `@cloudscape-design/global-styles`, `@cloudscape-design/collection-hooks`)
  - TanStack Query for server state synchronization
  - Modular structure: `app/`, `components/`, `hooks/`, `services/`, `types/`, `utils/`, `providers/`
- **Backend (`backend/`)** — Port `8000`
  - FastAPI + Uvicorn ASGI server
  - SQLite persistence via SQLAlchemy 2.0 ORM (`backend/data/route53.db`)
  - Pydantic v2 request/response validation & `pydantic-settings` configuration
  - Modular structure: `routers/`, `models/`, `schemas/`, `services/`, `auth/`, `db/`, `core/`, `tests/`

## Repository Structure

```text
.
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env
│   ├── pytest.ini
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── auth/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── routers/
│   │   ├── schemas/
│   │   └── services/
│   └── tests/
└── frontend/
    ├── .env.local
    ├── next.config.ts
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── app/
        ├── components/
        ├── hooks/
        ├── providers/
        ├── services/
        ├── types/
        └── utils/
```

## Local Development Setup

### 1. Environment Variables
Copy `.env.example` values if you need custom settings:
- Backend reads `backend/.env`
- Frontend reads `frontend/.env.local`

### 2. Run Backend (Port 8000)

```bash
cd backend
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Verify backend health & API docs:
- Health check: `http://localhost:8000/api/v1/health`
- OpenAPI docs: `http://localhost:8000/api/v1/docs`

Run backend tests:
```bash
cd backend
.venv/bin/pytest -v
```

### 3. Run Frontend (Port 3000)

```bash
cd frontend
npm install
npm run dev -- -p 3000
```

Verify frontend:
- Console UI: `http://localhost:3000`
- Type check: `cd frontend && npx tsc --noEmit`
- Production build: `cd frontend && npm run build`
