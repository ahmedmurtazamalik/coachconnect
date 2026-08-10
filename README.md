# CoachConnect

CoachConnect is a deliberately lean training-project MVP for discovering and booking local sports coaches. It demonstrates one complete marketplace loop—discover, request, accept, complete, review, and continue with an AI-generated training plan—without pretending to be a launch-ready marketplace.

**Live demo:** <https://coachconnect-alpha.vercel.app/>

![CoachConnect homepage](docs/screenshots/homepage.png)

![Coach discovery](docs/screenshots/coach-discovery.png)

## What the demo proves

- Credentials authentication with athlete, coach, and dual-profile accounts.
- Public coach discovery across a curated 25-sport catalog and keyword filters, plus natural-language AI search for an authenticated, onboarded athlete.
- Public coach and athlete profiles with repository-local or database-backed photography.
- Concrete coach availability with overlap and double-booking protection.
- Athlete booking requests, coach acceptance/decline, cancellation attribution, and completion.
- One review per athlete-owned completed booking.
- One validated, saved AI training plan per eligible booking.
- Responsive role-specific dashboards and accessible form/navigation behavior.
- Keyless Leaflet maps using OpenStreetMap tiles.

## Deliberate limits

This remains a four-day training MVP. It intentionally does **not** include real payment processing, payouts, refunds, messaging, email delivery, recurring calendars, time-zone conversion, moderation, background checks, analytics infrastructure, or separate microservices.

The billing form is browser-only validation for demonstrating the booking flow. Card details are not persisted or transmitted. OpenStreetMap's public tile service is suitable only for this low-volume demo; sustained traffic should use a dedicated OSM-compatible provider.

See [`docs/product-thinking.md`](docs/product-thinking.md) for the product hypotheses and [`STOCK_IMAGE_SOURCES.md`](STOCK_IMAGE_SOURCES.md) for bundled image sources and licenses.

## Architecture

CoachConnect is one TypeScript modular monolith. React Server Components perform reads, Server Actions perform mutations, Auth.js owns credentials sessions, Prisma owns persistence, and PostgreSQL is the sole database.

```mermaid
flowchart TD
    B[Browser] -->|Pages and forms| N[Next.js App Router]
    N --> R[React Server Components]
    N --> A[Server Actions]
    N --> H[Auth.js credentials handlers]
    R --> S[Feature queries and services]
    A --> G[Authorization and validation guards]
    H --> P[Prisma]
    S --> P
    G --> P
    P --> D[(PostgreSQL)]
    S --> M[Google Gemini adapter]
    M --> S
```

### Runtime destinations

| Concern | Destination |
|---|---|
| Pages, assets, Server Components, Server Actions, and Auth.js | One Vercel Next.js deployment |
| PostgreSQL | Supabase hosted PostgreSQL |
| Schema access and migrations | Prisma |
| AI inference | Google Gemini, called server-side |
| Coach and sports stock photography | Bundled under `public/` |
| Uploaded profile photos | PostgreSQL-backed profile-photo records |
| Maps | Client-side Leaflet with OpenStreetMap tiles |

The application has no independently deployed backend, internal REST layer, message broker, worker, or vector database. Authorization is enforced again inside each mutation rather than relying on hidden UI controls.

## Data model

The core persisted entities are:

- `User`
- `CoachProfile`
- `AthleteProfile`
- `ProfilePhoto`
- `AvailabilitySlot`
- `Booking`
- `Review`
- `TrainingPlan`

PostgreSQL constraints and transactional state transitions protect booking ownership, slot uniqueness, review uniqueness, profile-photo integrity, and retained booking history.

## Local setup

### Full Docker path

Requirements: Docker Engine with Compose v2.

```bash
cp .env.example .env
openssl rand -hex 16
# Put this value in POSTGRES_PASSWORD and in both DATABASE_URL and DIRECT_URL password segments.
openssl rand -base64 32
# Put this value in AUTH_SECRET.
docker compose up --build
```

The app becomes available at <http://localhost:3000>. Compose waits for PostgreSQL to become healthy, deploys Prisma migrations, runs the idempotent demo seed when `SEED_DEMO_DATA=true`, and starts Next.js.

To reset and prove the clean-room path:

```bash
docker compose down -v
docker compose up --build
```

### Native Node path

Requirements: Node.js 22, npm, and Docker Engine with Compose v2 for the local PostgreSQL service.

Create the native runtime configuration first:

```bash
cp .env.example .env
openssl rand -hex 16
# Put this value in POSTGRES_PASSWORD and in both DATABASE_URL and DIRECT_URL password segments.
openssl rand -base64 32
# Put this value in AUTH_SECRET.
```

Then start only PostgreSQL with Docker:

```bash
docker compose up -d db
```

Then run the app natively:

```bash
npm ci
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

Open <http://localhost:3000>.

## Environment variables

Start from [`.env.example`](.env.example); never commit real values.

| Variable | Required | Purpose |
|---|---:|---|
| `DATABASE_URL` | Yes | PostgreSQL connection used by Prisma |
| `DIRECT_URL` | Yes | Direct PostgreSQL connection used by Prisma migrations |
| `POSTGRES_PASSWORD` | Docker | Local Compose database password |
| `AUTH_SECRET` | Yes | Auth.js session signing secret; use a random value |
| `NEXTAUTH_URL` | Yes | Canonical application URL |
| `SEED_DEMO_DATA` | Local demo | Enables idempotent synthetic seed data |
| `GEMINI_API_KEY` | AI features | Server-side Google Gemini credential |
| `GEMINI_MODEL` | AI features | Gemini model identifier |

Without valid Gemini configuration, manual coach discovery and the rest of the marketplace remain usable; AI actions return a clear unavailable message rather than inventing output.

## Demo accounts

The idempotent seed creates synthetic accounts using password `CoachConnect123!`:

- Athlete: `athlete@coachconnect.demo`
- Coach: `coach@coachconnect.demo`

These credentials are for local/demo databases only. Additional seeded coach accounts exist to exercise discovery and incoming-booking states.

## AI features

CoachConnect has exactly two bounded AI capabilities.

### Natural-language coach search

An athlete can describe a need such as “a patient basketball coach for a beginner.” Gemini returns structured candidate filters only. Zod validates sport, level, coaching style, and keyword limits before ordinary Prisma queries select real database records. AI never returns rendered coach identities, executes SQL, or fabricates listings. Manual filters stay available if the model fails.

### Booking-bound training plan

An athlete can request a short structured plan for a booking they own. Ownership is checked before the model call. Zod bounds the number of weeks, sessions, durations, and activities before the plan is saved as structured JSON. Regeneration replaces the single saved plan; malformed responses are not persisted. Rendered plans state that they are general training guidance, not medical advice.

Automated tests use fake adapters and do not require network access. Live Gemini is a separate manual smoke check.

## Sports, maps, and photography

Coach and athlete profiles share a curated 25-sport catalog based primarily on the [official Olympic sports directory](https://olympics.com/en/sports/), with Strength, Yoga, and Padel retained as commonly coached marketplace categories. A profile can select up to three sports.

Leaflet profile maps use the canonical OpenStreetMap tile endpoint and retain visible linked attribution. No Google Maps key, cloud billing account, or payment card is required.

Demo coach cards and the homepage sports gallery use bundled Wikimedia Commons and Unsplash stock photography. Source pages, creators, derivative notices, and licenses are recorded in [`STOCK_IMAGE_SOURCES.md`](STOCK_IMAGE_SOURCES.md).

## Quality and verification

```bash
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run test:postgres
npm run test:day3-postgres
npm run build
npm audit --omit=dev --audit-level=high
```

The focused Vitest suite covers authorization, transaction guards, booking state transitions, review uniqueness, profile deletion/history behavior, public-profile fail-closed rules, AI schema bounds, profile-photo integrity, responsive component contracts, Leaflet cleanup, runtime configuration, and seed invariants.

The small Playwright route smoke test verifies public routes, credentials-provider availability, and authenticated-route redirection. A longer recorded marketplace journey is kept as a manual release/demo activity so the basic automated suite stays deterministic.

The README screenshots are generated against the clean seeded Docker database. Install the pinned Node dependencies and Playwright's Chromium binary once, then capture:

```bash
npm ci
npx playwright install chromium
npm run capture:docs
```

The capture script requires the exact 12 synthetic seeded coaches, validates HTTP responses, decodes every image, and fails instead of publishing unexpected profile data. It freezes animations and reduced-motion behavior for deterministic output, then replaces the tracked files only after both captures pass. Set `DOCS_BASE_URL` only when intentionally capturing another trusted seed-only environment.

## Deployment

The demo is deployed as one Next.js application on Vercel with Supabase used only as hosted PostgreSQL. Prisma, Auth.js, server-side authorization, migrations, and the modular-monolith architecture remain unchanged.

Deployment checklist:

1. Provision PostgreSQL and set the pooled `DATABASE_URL` plus the direct `DIRECT_URL` required by Prisma migrations.
2. Run `npm run db:deploy` against the target database from a trusted environment with both URLs configured.
3. Run `npm run db:seed` only for the demo dataset.
4. Configure `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `NEXTAUTH_URL`, `GEMINI_API_KEY`, and `GEMINI_MODEL` in Vercel.
5. Deploy the repository and smoke-test both roles, booking, completion, review, AI search, and a saved plan.

Do not expose database credentials or Gemini keys to the browser. There is no separate backend deployment.

## Five-minute demo route

1. Sign in as the seeded athlete.
2. Compare manual sport/keyword discovery with natural-language AI search.
3. Open a real coach profile and request an available slot.
4. Sign in as the coach, accept the request, and mark it completed.
5. Return as the athlete, leave the single booking-bound review, and generate/reload the saved training plan.
6. Close by noting the intentional MVP limits and the narrow marketplace hypothesis in `docs/product-thinking.md`.
