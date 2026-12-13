# AWS Route 53 console clone

This local assignment recreates hosted-zone and DNS record management with Cloudscape and a persistent mock account. It never changes public DNS or calls AWS. Use fictional credentials only.

## Run locally

Use Python 3.11 or later with venv and pip, Node.js 22.13+ on the 22.x line or Node 24+, and npm. The audit used Python 3.14.7, Node 25.4.0 and npm 11.7.0. Commands assume macOS or Linux and start in the repository root in two terminals.

### Terminal 1 — API and demo data

```sh
cd backend
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m app.db.seed
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Both startup and the optional seed command create the SQLite directory, tables and pending migrations. No database file is required in Git. The default file is `backend/data/route53.db`. Omit the seed command for a new empty database. Repeating it adds missing examples and can restore deleted demo records. It does not reset an existing account's password.

[Health](http://127.0.0.1:8000/api/health) · [Swagger](http://127.0.0.1:8000/docs) · [OpenAPI](http://127.0.0.1:8000/openapi.json)

### Terminal 2 — console

```sh
cd frontend
npm ci --no-audit
npm run dev -- --hostname 127.0.0.1 --port 3000
```

Open [Sign in](http://127.0.0.1:3000/login). Leave the account alias blank. The seeded **local fixture** uses IAM username `demo-admin` or `demo@example.com` and password `Demo@12345`. Alternatively, [create a mock account](http://127.0.0.1:3000/signup). An unseeded account starts with no zones. The account menu contains Sign out.

### Configuration

No environment file is required. For overrides, use the corresponding sections of [.env.example](.env.example) in `backend/.env` and `frontend/.env.local`. Keep the API path at `/api` and CSRF cookie at `r53_csrf` to match the client. Next rewrites relative requests to `BACKEND_INTERNAL_URL`. Restart after configuration changes and rebuild before production start. Keep the public URL relative and never place secrets in public settings.

If the standard ports are busy, use the following commands **after installing dependencies**. They use a separate database. Create an account at [alternate signup](http://127.0.0.1:13453/signup).

```sh
# From backend/
CORS_ORIGINS=http://127.0.0.1:13453 DATABASE_URL=sqlite:///./data/devcheck.db .venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 18453
```

```sh
# From frontend/
BACKEND_INTERNAL_URL=http://127.0.0.1:18453 npm run dev -- --hostname 127.0.0.1 --port 13453
```

## Features and architecture

- `frontend/src/app` contains the Next.js App Router pages. TypeScript client components in `components` use Cloudscape tables, navigation, forms, dialogs and Flashbar. `providers` and `hooks` manage auth, notifications and TanStack Query. `services` calls the API. `types` and `utils` hold shared types and validation. Only the theme preference uses localStorage.
- `backend/app/main.py` mounts FastAPI routers. `schemas` validates requests with Pydantic. `auth` checks cookies and CSRF, `services` enforces ownership and DNS rules, `models` defines SQLAlchemy relationships, and `db` manages SQLite sessions, migrations and seeding.
- Passwords use salted PBKDF2 hashes. Session token hashes persist in SQLite. The HttpOnly session cookie lasts 24 hours by default. Use the same browser hostname throughout a session.
- Create public or private zones, search, filter, sort, paginate, edit descriptions and delete empty zones. Same-name zones have distinct IDs. Each zone begins with NS and SOA. Remove user records before deleting a zone.
- Manage **A, AAAA, CNAME, TXT, MX, NS, PTR, SRV and CAA**. Enter one value per line. Use a blank name for the apex and a subdomain for CNAME. Ordinary TTLs are integers from 0 through 2147483647 seconds. Record identity includes zone, normalized name, type and set identifier. Batch creation, bulk deletion, BIND preview/import and JSON/BIND export are available.
- Dashboard, Traffic policies, Health checks, Resolver and Profiles are navigable placeholders. Domains, auxiliary service menus, CloudShell, VPCs, routing policies and alias targets are simulations. No real IAM, delegation, DNS resolution or routing engine is provided. The console uses a client-side session gate and server-side API authorization. This is a local assignment with a public demo fixture.

## Verification

```sh
# From backend/
.venv/bin/python -m pytest -q
.venv/bin/python -m pip check
```

Tests under `backend/tests` use temporary databases. Use the default API prefix and cookie names. Stop the development frontend before building.

```sh
# From frontend/
npm run lint
npx tsc --noEmit
npm audit --omit=dev
npm run build
npm start -- --hostname 127.0.0.1 --port 3000
```

For a browser check, sign in, create a disposable zone, add an A record for `www` with `192.0.2.1`, edit it and refresh. Restart the backend with the same database and confirm the session and value persist. Delete the record, then confirm zone deletion by typing `delete`. See [AUDIT.md](AUDIT.md) for executed checks and limitations.
