# AWS Route 53 Management Console Clone

A full-stack, production-quality educational clone of the **Amazon Route 53** landing page, AWS Sign-In / Sign-Up flows, and **AWS Route 53 Management Console** built with **Next.js (App Router, TypeScript)**, **AWS Cloudscape Design System**, **FastAPI**, **SQLAlchemy**, and **SQLite**.

> **Live Hosted Demo:** [https://aws-route53-7fk2.onrender.com/](https://aws-route53-7fk2.onrender.com/)
>
> **Demo Login Credentials:**
> - **Email / IAM Username:** `demo@example.com` (or `demo-admin`)
> - **Password:** `Demo@12345`

> [!IMPORTANT]
> **Educational Disclaimer:** This project is an educational technical assignment clone. It does **not** perform actual DNS resolution, modify real DNS servers, connect to real AWS APIs, or require AWS credentials. It is not affiliated with or endorsed by Amazon Web Services, Inc.

---

## Table of Contents

1. [Project Overview & Assignment Objective](#project-overview--assignment-objective)
2. [Implemented Features](#implemented-features)
3. [Implemented Bonus Features](#implemented-bonus-features)
4. [Technology Stack](#technology-stack)
5. [Application Screenshots](#application-screenshots)
6. [Architecture Overview](#architecture-overview)
7. [Repository Folder Structure](#repository-folder-structure)
8. [Database Schema & Relationships](#database-schema--relationships)
9. [API Endpoint Overview](#api-endpoint-overview)
10. [Local Setup & Installation (macOS / Linux / Windows)](#local-setup--installation-macos--linux--windows)
11. [Testing Instructions](#testing-instructions)
12. [Known Limitations](#known-limitations)

---

## Project Overview & Assignment Objective

The objective of this project is to faithfully recreate the **AWS Route 53 Management Console** user experience, visual design, navigation hierarchy, and core DNS management workflows using official AWS UI patterns (**Cloudscape Design System**) backed by a persistent **FastAPI + SQLite** REST API.

---

## Implemented Features

### Authentication & Session Persistence
- **Mock Sign-In (`/login`)**: Classic **IAM user sign in** (with Amazon Lightsail promo card and announcement banner) plus **Sign in to AWS** (`Change to new experience`), with show/hide password and inline error handling.
- **Account Registration (`/signup`)**: `Sign up for AWS` multi-step registration that creates real user accounts in SQLite (`POST /api/auth/register`).
- **Session Persistence & Logout**: Cryptographically random session tokens stored as SHA-256 hashes (`token_hash`) in SQLite (`sessions` table) via `HttpOnly` cookie (`r53_session`) and CSRF double-submit cookie (`r53_csrf`). Protected routes automatically redirect unauthenticated users to `/login`.

### Hosted Zones Management (`/hosted-zones`)
- **View & Search**: Server-side search (by domain name, zone ID, or description), `PUBLIC` / `PRIVATE` filtering, multi-column sorting, pagination, column preferences, and accurate calculated `record_count`.
- **Create Hosted Zone (`/hosted-zones/create`)**: Supports **Public** and **Private** hosted zones (with simulated VPC Region / VPC ID fields), generates realistic Route 53 Zone IDs (`Z0...`), and atomically provisions default `NS` and `SOA` system records.
- **Edit & Delete Hosted Zone**: Edit zone description (`PATCH /api/hosted-zones/{zone_id}`) while keeping immutable fields locked; Route 53-style deletion guardrail blocks deleting zones that still contain non-default user DNS records.

### DNS Records Management (`/hosted-zones/[zoneId]`)
- **All 9 Required Record Types**: `A`, `AAAA`, `CNAME`, `TXT`, `MX`, `NS`, `PTR`, `SRV`, and `CAA` (plus system-managed `SOA` and apex `NS` records).
- **Quick Create Record (`/hosted-zones/[zoneId]/records/create`)**: Dynamic type hints, `.domain` suffix badge, multi-value support (one per line), TTL presets, simulated Alias target toggle, Routing policy metadata, and **Add another record** atomic batch creation.
- **Edit & Delete**: Modal editing with prepopulated values, single and bulk record deletion with confirmation dialogs, and system `NS`/`SOA` deletion protection.
- **Validation**: Client- and server-side validation for IPv4, IPv6, FQDNs, MX priority, SRV weights/ports, CAA flags/tags, TTL bounds (`0`–`2147483647`), CNAME-at-apex prevention, CNAME conflict detection, and duplicate identity checks.

### Mocked Non-Core Console Sections
Built with the reusable [ComingSoon](file:///Users/pranav/Desktop/AWS%20Route53/frontend/src/components/common/ComingSoon.tsx) Cloudscape component:
- **Dashboard** (`/dashboard`)
- **Traffic Policies & IP-based Routing** (`/traffic-policies`, `?view=records`, `?view=cidr`)
- **Health Checks & ARC** (`/health-checks`, `?view=arc`)
- **Resolver & DNS Firewall** (`/resolver?view=global`, `shared`, `vpcs`, `inbound`, `outbound`, `rules`, `query-logging`, `outposts`, `firewall`)
- **Profiles** (`/profiles`)
- **Domains** (`/domains?view=registered`, `requests`)

---

## Implemented Bonus Features

1. **Dark Mode**: Supports **Light**, **Dark**, and **Browser default (System)** via Cloudscape `applyMode` and `prefers-color-scheme` listener in [ThemeProvider.tsx](file:///Users/pranav/Desktop/AWS%20Route53/frontend/src/providers/ThemeProvider.tsx), accessible from the top navigation Settings gear and Account menu, persisted in `localStorage`.
2. **Bulk Operations**: Multi-row selection, select-all on current page, selection count indicator (`Records (N — K selected)`), transactional bulk delete (skipping protected system records), and bulk export of selected records.
3. **JSON Export**: Downloadable sanitized zone + records JSON (`GET /api/hosted-zones/{zone_id}/export/json`), excluding `user_id`, `password_hash`, and session tokens.
4. **BIND Zone File Export**: Standard BIND export (`$ORIGIN`, `$TTL`, `@`, relative names, `TXT` quoting, `MX`, `SRV`, `CAA`, multi-value records) via `GET /api/hosted-zones/{zone_id}/export/bind`, with explicit warnings when Route 53-specific Alias or non-`SIMPLE` routing metadata cannot be represented in BIND.
5. **BIND Zone File Import**: AWS-style **Import zone file** modal supporting `.zone`/`.txt` upload or paste, `dnspython` parsing, `dry_run` preview table, duplicate & CNAME conflict checks, `$INCLUDE`/`$GENERATE` directive blocking (`allow_include=False`), and atomic transactional import (`POST /api/hosted-zones/{zone_id}/import/bind`).
6. **Keyboard Shortcuts**: Global shortcuts in [ConsoleShell.tsx](file:///Users/pranav/Desktop/AWS%20Route53/frontend/src/components/layout/ConsoleShell.tsx) (`/` focus search, `c` create zone/record, `r` refresh table, `Esc` close dialogs/drawers, `?` open shortcuts help dialog), safely ignored while typing in form inputs.

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript (strict) |
| **UI Library** | AWS Cloudscape Design System (`@cloudscape-design/components`, `@cloudscape-design/global-styles`, `@cloudscape-design/collection-hooks`) |
| **Server State** | TanStack Query v5 (`@tanstack/react-query`) |
| **Backend** | Python 3.12+, FastAPI, Uvicorn |
| **Validation** | Pydantic v2, `pydantic-settings`, `dnspython` |
| **Database & ORM** | SQLite (`backend/data/route53.db`), SQLAlchemy 2.0 |
| **Testing** | `pytest`, `httpx` / FastAPI `TestClient`, ESLint, `tsc --noEmit` |

---

## Application Screenshots

| Landing Page | Sign-In (`IAM user sign in`) |
| :---: | :---: |
| ![Landing Page](docs/screenshots/01-landing-page.png) | ![Login Page](docs/screenshots/02-login-page.png) |

| Sign-Up (`Sign up for AWS`) | Hosted Zones List |
| :---: | :---: |
| ![Sign-Up Page](docs/screenshots/03-signup-page.png) | ![Hosted Zones List](docs/screenshots/04-hosted-zones-list.png) |

| Create Hosted Zone | Hosted Zone Details & DNS Records |
| :---: | :---: |
| ![Create Hosted Zone](docs/screenshots/05-create-hosted-zone.png) | ![Hosted Zone Details](docs/screenshots/06-hosted-zone-details-records.png) |

| Quick Create DNS Record | Edit DNS Record Modal |
| :---: | :---: |
| ![Create DNS Record](docs/screenshots/07-create-dns-record.png) | ![Edit DNS Record](docs/screenshots/08-edit-dns-record.png) |

| Search & Filter Records | Dark Mode |
| :---: | :---: |
| ![Search & Filter](docs/screenshots/09-search-filter-records.png) | ![Dark Mode](docs/screenshots/10-dark-mode.png) |

| BIND Zone File Import Modal |
| :---: |
| ![BIND Import Modal](docs/screenshots/11-bind-import-modal.png) |

---

## Architecture Overview

```mermaid
flowchart LR
    Browser["Browser (Next.js App Router + Cloudscape UI)"]
    NextProxy["Next.js Server (:3000)\n/api/* Rewrite Proxy"]
    FastAPI["FastAPI Backend (:8000)\nAuth, CSRF, Validation, Services"]
    SQLite[("SQLite DB\nbackend/data/route53.db")]

    Browser -->|"HTTPS / HTTP + HttpOnly Cookies"| NextProxy
    NextProxy -->|"Proxies /api/* to 127.0.0.1:8000"| FastAPI
    FastAPI -->|"SQLAlchemy ORM + PRAGMA foreign_keys=ON"| SQLite
```

---

## Repository Folder Structure

```text
.
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── README.md
├── backend/
│   ├── .env.example
│   ├── pytest.ini
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py
│   │   ├── auth/           # Session & CSRF dependencies
│   │   ├── core/           # Config, exceptions, password/token hashing
│   │   ├── db/             # Session, migrations, init_db, idempotent seed
│   │   ├── models/         # User, UserSession, HostedZone, DnsRecord, UserPreference, SchemaMigration
│   │   ├── routers/        # health, auth, preferences, hosted_zones, dns_records
│   │   ├── schemas/        # Pydantic request/response contracts
│   │   └── services/       # Business logic, DNS validation, BIND/JSON import-export
│   └── tests/              # pytest automated suite
├── docs/
│   └── screenshots/        # Application screenshots used in README
└── frontend/
    ├── .env.example
    ├── next.config.ts      # /api/* rewrite proxy to FastAPI
    ├── package.json
    ├── package-lock.json
    └── src/
        ├── app/            # App Router pages (/, /login, /signup, /hosted-zones, /coming-soon, etc.)
        ├── components/     # Cloudscape layout shell, landing, hosted-zone & record modals/forms
        ├── hooks/          # TanStack Query hooks
        ├── providers/      # Auth, Query, Theme, Notifications, TableState providers
        ├── services/       # API client & typed endpoints
        ├── types/          # TypeScript interfaces
        └── utils/          # DNS validation, navigation & constants
```

---

## Database Schema & Relationships

```mermaid
erDiagram
    users ||--o{ sessions : "has"
    users ||--o| user_preferences : "has"
    users ||--o{ hosted_zones : "owns"
    hosted_zones ||--o{ dns_records : "contains"

    users {
        string id PK
        string username UK
        string email UK
        string password_hash
        datetime created_at
        datetime updated_at
    }

    sessions {
        string id PK
        string user_id FK
        string token_hash UK
        datetime created_at
        datetime expires_at
    }

    user_preferences {
        string user_id PK,FK
        string theme_mode
        datetime updated_at
    }

    hosted_zones {
        string id PK
        string user_id FK
        string name
        string description
        string zone_type
        string caller_reference UK
        string vpc_id
        string vpc_region
        json name_servers
        datetime created_at
        datetime updated_at
    }

    dns_records {
        string id PK
        string hosted_zone_id FK
        string name
        string record_type
        json values
        integer ttl
        string routing_policy
        boolean is_alias
        json alias_target
        string set_identifier
        string health_check_id
        text routing_config
        boolean is_system_record
        datetime created_at
        datetime updated_at
    }
```

- **Cascading Integrity**: `PRAGMA foreign_keys=ON` is enforced on every SQLite connection. Deleting a `hosted_zones` row cascades to its `dns_records`, preventing orphaned DNS records.
- **Record Identity Uniqueness**: Unique functional index `uq_dns_records_identity` on `(hosted_zone_id, name, record_type, coalesce(set_identifier, ''))`.
- **Migrations**: Tracked idempotently in `schema_migrations` via [migrations.py](file:///Users/pranav/Desktop/AWS%20Route53/backend/app/db/migrations.py).

---

## API Endpoint Overview

Interactive OpenAPI/Swagger documentation is available at `http://localhost:8000/docs`.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check & SQLite connection status |
| `POST` | `/api/auth/register` | Register a new local console user |
| `POST` | `/api/auth/login` | Authenticate user and set `HttpOnly` session + CSRF cookies |
| `POST` | `/api/auth/logout` | Invalidate backend session and clear auth cookies |
| `GET` | `/api/auth/me` | Return current authenticated session user |
| `GET` | `/api/preferences` | Get current user preferences |
| `PATCH` | `/api/preferences` | Update user preferences |
| `GET` | `/api/hosted-zones` | List hosted zones (search, `zone_type` filter, sort, pagination) |
| `POST` | `/api/hosted-zones` | Create public/private hosted zone + default `NS` & `SOA` records |
| `GET` | `/api/hosted-zones/{zone_id}` | Get hosted zone details and record count |
| `PATCH` | `/api/hosted-zones/{zone_id}` | Update permitted hosted zone fields (`description`) |
| `DELETE` | `/api/hosted-zones/{zone_id}` | Delete empty hosted zone (rejects if non-default records exist) |
| `GET` | `/api/hosted-zones/{zone_id}/export/json` | Export zone & records (or `?record_ids=`) as JSON |
| `GET` | `/api/hosted-zones/{zone_id}/export/bind` | Export records (or `?record_ids=`) as BIND zone file + warnings |
| `POST` | `/api/hosted-zones/{zone_id}/import/bind` | Preview (`dry_run=true`) or transactionally import BIND zone file |
| `GET` | `/api/hosted-zones/{zone_id}/records` | List DNS records (search, type/policy filter, sort, pagination) |
| `POST` | `/api/hosted-zones/{zone_id}/records` | Create a single DNS record set |
| `POST` | `/api/hosted-zones/{zone_id}/records/batch` | Atomically create multiple DNS record sets (Quick Create) |
| `POST` | `/api/hosted-zones/{zone_id}/records/bulk-delete` | Bulk delete selected non-system DNS records |
| `GET` | `/api/hosted-zones/{zone_id}/records/{record_id}` | Retrieve a single DNS record |
| `PATCH` | `/api/hosted-zones/{zone_id}/records/{record_id}` | Update a DNS record (system records lock name/type/policy) |
| `DELETE` | `/api/hosted-zones/{zone_id}/records/{record_id}` | Delete a non-system DNS record |

---

## Local Setup & Installation (macOS / Linux / Windows)

### Prerequisites
- **Node.js** `>= 20.x` and **npm** `>= 10.x`
- **Python** `>= 3.12` (with `venv` and `pip`)
- **Git**

### 1. Clone & Configure Environment Variables

**macOS / Linux (bash/zsh):**
```bash
git clone https://github.com/Pranav29Arora/AWS-Route53.git
cd AWS-Route53
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

**Windows (PowerShell):**
```powershell
git clone https://github.com/Pranav29Arora/AWS-Route53.git
cd AWS-Route53
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

#### Environment Variables Reference

| File | Variable | Example / Default | Purpose |
| :--- | :--- | :--- | :--- |
| `backend/.env` | `DATABASE_URL` | `sqlite:///./data/route53.db` | SQLite database path |
| `backend/.env` | `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Allowed browser origins |
| `backend/.env` | `SECRET_KEY` | `change-this-to-a-random-local-secret` | Signing/config secret |
| `backend/.env` | `AUTO_SEED` | `true` | Idempotently seed demo user & sample zones on startup |
| `backend/.env` | `APP_ENV` | `development` | `development` or `production` (controls `Secure` cookie flag) |
| `frontend/.env.local` | `NEXT_PUBLIC_API_BASE_URL` | `/api` | Same-origin API prefix |
| `frontend/.env.local` | `BACKEND_INTERNAL_URL` | `http://127.0.0.1:8000` | Next.js rewrite destination to FastAPI |

### 2. Backend Setup, Database Initialization & Startup

**macOS / Linux:**
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Initialize SQLite schema & idempotently seed demo user + sample zones
python -m app.db.seed

# Start FastAPI server on port 8000
uvicorn app.main:app --reload --port 8000
```

**Windows (PowerShell):**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Initialize SQLite schema & idempotently seed demo user + sample zones
python -m app.db.seed

# Start FastAPI server on port 8000
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup & Startup

In a second terminal:
```bash
cd frontend
npm install
npm run dev -- -p 3000
```

Open **`http://localhost:3000`** in your browser and sign in with:
- **Email / IAM username:** `demo@example.com` (or `demo-admin`)
- **Password:** `Demo@12345`

---

## Testing Instructions

### Backend Automated Tests (`pytest`)
Uses an isolated temporary SQLite database (never touches your local `backend/data/route53.db`):
```bash
cd backend
# macOS/Linux:
.venv/bin/pytest -v
# Windows:
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend Lint, Typecheck & Production Build
```bash
cd frontend
npm run lint
npx tsc --noEmit
npm run build
```

---

## Known Limitations

- **No Live DNS Resolution**: Records are stored and validated in SQLite only; no authoritative DNS server or public DNS propagation occurs.
- **Simulated AWS Integrations**: Private VPC associations, Hosted Zone Tiers (`Standard`/`Advanced`), Tags, Alias targets (CloudFront/ALB/S3), Health Check IDs, and non-`SIMPLE` routing metadata are UI/database simulations.
- **Mocked Console Sections**: `Dashboard`, `Health checks`, `Profiles`, `Global Resolver`, `VPC Resolver`, `Domains`, `IP-based routing`, `Traffic flow`, `DNS Firewall`, and `Application Recovery Controller` display Cloudscape **Coming Soon** placeholder views.
- **Single-Node SQLite**: Designed for local/single-instance evaluation (on Render Free tier without a persistent disk, SQLite resets when the container restarts).
