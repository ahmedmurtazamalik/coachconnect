# CoachConnect

A deliberately lean training-project MVP for discovering and booking local sports coaches. The frontend and backend are one Next.js modular monolith: server actions and Auth.js own validation/authentication, Prisma owns persistence, and PostgreSQL stores the six MVP entities.

## Day 1 foundation

- Next.js App Router, TypeScript, Tailwind CSS
- Credentials authentication with athlete/coach roles
- PostgreSQL schema and initial SQL migration
- Deterministic seed data with 12 coaches and concrete future slots
- Keyless Leaflet maps backed by OpenStreetMap tiles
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

## Maps

CoachConnect uses Leaflet with OpenStreetMap tiles for profile location selection and public profile maps. No API key, billing account, or payment card is required. Keep the visible OpenStreetMap attribution and follow the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/). For sustained commercial traffic, configure a dedicated OSM-compatible tile provider instead of relying on the community tile service.

## Sports and photography

Coach and athlete profiles use a curated 25-sport catalog based primarily on the [official Olympic sports directory](https://olympics.com/en/sports/), with Strength, Yoga, and Padel retained as commonly coached marketplace categories. Users can add up to three sports from a compact dropdown rather than scanning a long checkbox list.

Demo coach cards and the homepage sports gallery use bundled Wikimedia Commons and Unsplash stock photography rather than generated initials artwork. See [`STOCK_IMAGE_SOURCES.md`](./STOCK_IMAGE_SOURCES.md) for the source manifest and license reference.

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

The authoritative four-day scope remains in the parent `Planning Artifacts/` directory. Do not add real payment processing, chat, recurring calendars, notifications infrastructure, or separate services.
