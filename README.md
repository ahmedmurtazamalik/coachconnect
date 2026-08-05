# CoachConnect

A deliberately lean training-project MVP for discovering and booking local sports coaches. The frontend and backend are one Next.js modular monolith: server actions and Auth.js own validation/authentication, Prisma owns persistence, and PostgreSQL stores the six MVP entities.

## Day 1 foundation

- Next.js App Router, TypeScript, Tailwind CSS
- Credentials authentication with athlete/coach roles
- PostgreSQL schema and initial SQL migration
- Deterministic seed data with 12 coaches and concrete future slots
- Docker Compose topology for app + PostgreSQL
- Vitest unit contracts and Playwright route smoke test

## Local setup

### Docker path

```bash
cp .env.example .env
openssl rand -hex 16
# Paste this value into POSTGRES_PASSWORD and the password segment of DATABASE_URL.
openssl rand -base64 32
# Paste this second value into AUTH_SECRET. Keep SEED_DEMO_DATA=true only for local demo data.
docker compose up --build
```

The app will be available at <http://localhost:3000>. The container startup applies migrations and runs the idempotent demo seed.

### Native Node path

Start PostgreSQL using `docker compose up -d db`, then run:

```bash
# Create .env and generate AUTH_SECRET as shown above first.
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

## Demo accounts

Both seeded accounts use password `CoachConnect123!`.

- Athlete: `athlete@coachconnect.demo`
- Coach: `coach@coachconnect.demo`

These credentials are synthetic and intended only for the local/demo database.

## Quality commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```

The authoritative four-day scope remains in the parent `Planning Artifacts/` directory. Do not add payments, maps, chat, recurring calendars, notifications infrastructure, or separate services.
