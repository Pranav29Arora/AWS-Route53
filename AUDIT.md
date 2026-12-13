# Route 53 submission audit

## Initial assessment before edits

The tracked tree started clean. Inventory covered the tracked application, tests, assets, settings and manifests. Review concentrated on the console, API and persistence paths. All 12 existing tests passed using temporary SQLite files. The live AWS console could not be inspected.

|Area|Initial|Finding, impact and recommended action|
|---|---:|---|
|UI|18/25|Medium. frontend/src/app/hosted-zones/page.tsx labels zone search as records and advertises unavailable settings. Describe actual filters. Custom AwsTopNav adds keyboard and responsive review work.|
|Frontend|11/15|High. frontend/src/providers/AuthProvider.tsx treats failed logout as success. AppProviders.tsx keeps table state across users. Clear private state on identity changes and show logout errors.|
|API|11/15|High. backend/app/main.py returns raw validation errors. Missing login identifier reproduced HTTP 500 and rejected inputs can be reflected. Return safe fields only. Tighten TTL and DNS syntax in schemas and services.|
|Database|13/15|Medium. backend/app/models/dns_record.py supplies a default TTL on null alias inserts. Preserve null. Foreign keys, migrations and record identity index already exist.|
|Maintainability|7/10|Medium. Repeated DNS checks diverge across tiers. Server search treats underscores as SQL wildcards. Align checks and use literal searches. Large custom navigation and landing modules remain.|
|Documentation|6/10|High. README.md gives incorrect health and Swagger URLs and omits account setup, DNS scope and limitations. Replace starter frontend instructions and verify a clean setup.|
|Completeness|9/10|Medium. CRUD coverage exists but edge cases and browser behavior require execution. Expand regression coverage and test real restarts.|
|Total|75/100|Internal assessment only.|

## Final verdict — READY WITH MINOR LIMITATIONS

The clean checkout installed, built and ran. Chrome exercised both resource lifecycles, including creation of all nine types. An actual process restart retained the sign-in and record. No blocking assignment defect remains in the tested paths. The main uncertainty is visual similarity to a signed-in AWS console. This assessment covers a local mock application.

### Final scorecard

|Criterion|Before|After|Evidence, changes and remaining deductions|
|---|---:|---:|---|
|UI similarity|18/25|20/25|Cloudscape AppLayoutToolbar, SideNavigation, BreadcrumbGroup, Table, Select, Modal, Flashbar and Pagination render in the console. Fixed invisible alerts, misleading search text, missing Escape behavior and mobile overlap. No live visual baseline. Custom header and CSS token overrides remain.|
|Frontend|11/15|13/15|Restored actual message state with dismissal and a five-message limit. Failed logout now warns and allows retry. Reset table state by account, refresh session on focus, clear private queries on session changes and limit selection to visible items. Restored signup navigation. Browser automation was temporary. Cross-tab races and every selection edge case were not tested.|
|Backend/API|11/15|13/15|Fixed login validation 500, prevented raw inputs and exception contexts in validation responses, normalized expiration to UTC, tightened DNS and TTL checks and added literal ID searches. Authentication, CSRF, owner isolation and CRUD tests pass. DNS validation is a supported subset. Mock login has no rate limiting.|
|Database|13/15|14/15|Removed the ORM default that could replace null alias TTL. The API retains a 300-second ordinary default. Verified FK enforcement, record identity, rollback, no orphans, idempotent seed and process restart. No load test or migration test on arbitrary historical databases. Existing stored values were left intact.|
|Code quality|7/10|8/10|Lint, type check, build, pip check and regression tests pass. Removed unused configuration and consolidated private cache clearing. Large navigation and sign-in files, duplicated client/server rules, unused PlaceholderServicePage and starter assets remain.|
|Documentation|6/10|9/10|Corrected URLs, mock fixture, startup, optional settings, supported types, limitations, tests and alternate ports. Verified clean setup on macOS only. Python package versions are ranged.|
|Completeness|9/10|9/10|All mandatory areas have exercised paths. Additional checks found and resolved the notification and signup problems after initial scoring. Wider browser, accessibility and visual coverage would increase confidence.|
|**Total**|**75/100**|**86/100**|Internal rubric, no official grade implied.|

### Defects and impact

- **High** — NotificationProvider.notify returned an ID without updating state. All console callers lost Flashbar feedback. Verified both creation success and a blocked zone deletion after the fix.
- **High** — An invalid login without an identifier produced 500 because a model validation exception reached JSON serialization. The new 422 response only exposes location, message and type. Synthetic password markers were absent.
- **High** — A failed logout previously announced success even if the server session survived. Chrome intercepted logout once with 503, observed the error, retried and reached login.
- **Medium** — The classic sign-in account link opened a placeholder. It now opens the actual signup flow. Mock-only guidance appears before credential entry.
- **Medium** — A 390 px viewport previously produced 422 px of page width and overlapping account controls. The revised header measured 390 px with the account control ending at 382 px. Secondary header actions collapse on small screens. Table columns remain horizontally scrollable.
- **Medium** — DNS search omitted the resource ID and treated underscores and percent signs as wildcards. Zone and record searches now escape them. Invalid cases include boolean TTL, unmatched CAA quotes, scoped IPv6, malformed numeric fields and absolute names outside the zone.
- **Medium** — Fixed stale row actions and added a previous-page fallback when deleting the last displayed items. The last-page deletion branch was reviewed but not separately exercised in Chrome.

### Mandatory requirements and execution record

Each pass applies to the scope stated. Test numbers correspond to the requested scenarios.

|Scenarios|Result|Execution evidence|
|---|---|---|
|1–5 Auth|Pass|Chrome redirected a signed-out hosted-zone request, rejected a bad password, signed up, signed out, logged back in and refreshed. API tests cover cookies, expiry, hashed session tokens, logout invalidation, unauthorized access, CSRF and disallowed origins.|
|6–10 Hosted zones|Pass|Chrome created, viewed, edited a description, filtered and deleted a zone. API tests cover public/private defaults, normalization, sorting and account isolation.|
|11–15 DNS|Pass|Chrome created A, AAAA, CNAME, TXT, MX, NS, PTR, SRV and CAA, searched, selected type A, edited an A value, deleted it and bulk-deleted the other eight. API suite also covers alias creation and reads. Individual edit flows for every type were not run.|
|16–18 Validation and duplicates|Pass|Invalid examples for each type, negative/oversized/fractional/string/boolean/null ordinary TTL, zero TTL, duplicate records, CNAME conflicts and rollback. Retained the repository's explicit same-name hosted-zone behavior with distinct IDs.|
|19 Pagination|Pass|Chrome reached the second page of 32 zones and found the last private zone. API record pagination reported three pages for 12 records at five per page.|
|20–23 Dialogs, feedback, empty and error states|Pass|Chrome confirmed record and zone deletion, hit a real 409 for nonempty zone deletion, saw success and error messages, empty zones and no matching records. Simulated 503 tested logout recovery. No full database outage was induced.|
|24–25 Persistence and relationships|Pass|Uvicorn stopped and restarted against the same temporary file. Original cookie and record ID returned the original value. Independent engine test also passed. Checked PRAGMA foreign_keys, foreign_key_check, deletion cleanup, wrong-zone lookup and cross-user isolation.|
|26–27 Navigation and refresh|Pass|Clicked Dashboard, Traffic policies, Health checks, Global resolvers and Profiles in the sidebar. Observed corresponding h1, breadcrumb navigation and Coming Soon content. Reloaded the zone detail route. Other Resolver subviews were not exhaustively traversed.|
|28 Build|Pass|Next.js 16.5.1 production build completed, including TypeScript and 15 static pages. Production start served the Chrome tests.|
|29–30 Clean setup|Pass with warnings|Installed from requirements in a fresh venv and installed 375 npm packages with npm ci. Started without a local database. First explicit seed created three zones and 15 user records, second created zero. Verified development login page, proxied health, Swagger and OpenAPI. Used alternate ports because existing processes occupied 3000 and 8000.|

### Engineering and verification notes

- Baseline 12 passed. Final 15 passed in both the isolated install and existing environment. The added tests cover validation redaction, DNS boundaries/search and direct FK cleanup. One Starlette warning concerns the TestClient httpx adapter. npm reported ESLint peer overrides. ESLint and TypeScript exited successfully. npm audit --omit=dev reported zero known production vulnerabilities. pip check found no broken requirements. There was no comprehensive Python advisory scan or penetration test.
- Initial sandbox DNS and socket failures were resolved with approved retries. A first browser selector for the zone dropdown timed out. The rerun selected the visible option and passed. No unresolved failed mandatory scenario was observed. The final Chrome console logged expected HTTP errors for anonymous session lookup, bad login, nonempty zone deletion and the injected logout failure. No uncaught page exception was observed.
- The App Router layout provides metadata and wraps interactive client views. Query hooks call real REST endpoints with credentials and invalidate zone and record caches. Theme storage is local. API routers delegate to Pydantic schemas and services with per-request SQLAlchemy sessions. Owned-zone checks precede record access. Foreign keys, a functional unique record index, default NS/SOA and transactional batch writes support integrity. Passwords are salted PBKDF2 hashes. The seed password is a public demo constant. Do not use real AWS credentials.
- UI review used local Chrome at 1500 × 950 and 390 × 844. Desktop showed the global bar, expandable hierarchy, breadcrumb toolbar, aligned filters, sortable columns, count and primary action. Mobile review covered the zone list and account menu. The [AWS console](https://console.aws.amazon.com/route53/) was inaccessible. [AWS hosted-zone guidance](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/hosted-zone-public-considerations.html) provided a functional NS/SOA reference only. Exact typography, spacing and color parity are unverified. Native TopNavigation or ButtonDropdown could simplify the custom header menus in a future pass. Replacement would require checking the existing custom utility panels. Hover, focus order, loading transitions, dark mode, screen readers, Safari and Firefox were not comprehensively tested.
- The inventory included 137 tracked files. Source review focused on executable assignment paths. No exhaustive line-by-line assurance is claimed for generated manifests, promotional content or assets. No stack change, repository dependency addition, migration rewrite or real AWS integration was made.

### Changed files

- Root — `AUDIT.md` (new), `README.md`, `.env.example`, `.gitignore`.
- Under `backend/app/` — `core/config.py`, `main.py`, `models/dns_record.py`, `routers/auth.py`, `schemas/auth.py`, `schemas/dns_record.py`, `services/dns_record_service.py`, `services/dns_validation.py`, `services/hosted_zone_service.py`.
- Under `backend/tests/` — `test_dns_records.py`, `test_health.py`, `test_persistence_and_seed.py`.
- Under `frontend/` — `README.md`, `next.config.ts`.
- Under `frontend/src/` — `app/globals.css`, `app/hosted-zones/page.tsx`, `app/hosted-zones/[zoneId]/page.tsx`, `app/login/page.tsx`, `app/signup/page.tsx`, `components/layout/AwsTopNav.tsx`, `providers/AppProviders.tsx`, `providers/AuthProvider.tsx`, `providers/NotificationProvider.tsx`, `utils/constants.ts`, `utils/dnsValidation.ts`.

### Submission and reproduction

Use the [README setup commands](README.md#run-locally) and [verification commands](README.md#verification). The application source and tests checked against the temporary checkout matched the workspace. No local database or real environment file was tracked. Checked ignore behavior for secrets, SQLite sidecars, dependencies and build output. A limited scan for common key formats found no matches. The final changes are unstaged, including the new report. Include it when preparing the submission. No commit, push or deployment was performed. Temporary servers were stopped. Existing user services and data were left alone.
