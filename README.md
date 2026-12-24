# Human Theory

Public website and private workspace for a behavioural intelligence and consulting venture. **Behaviour is business.**

## Run it

Needs Node 22 or later. No Docker and no accounts.

```bash
npm install
```
```bash
cp .env.example .env.local
```
```bash
npm run dev
```

Open http://localhost:3000. The site uses a real Postgres database stored in `.data/pglite`, created on first use. Enquiries sent from the contact form are saved there.

| Command | What it does |
|---|---|
| `npm run demo` | Same site with fake, clearly labelled records in a separate database |
| `npm run check` | Types, lint, unit and database tests |
| `npm run build` then `npm run test:e2e` | Browser tests. Needs Google Chrome |
| `npm run db:migrate` | Applies migrations to `DATABASE_URL` |

Only one process can open a local database at a time.

## What works today

| Area | Status |
|---|---|
| Public website, all pages in the brief plus a privacy notice | Implemented and tested |
| Enquiry form: validation, storage, rate limit | Implemented and tested |
| Publications and case studies: display, search, filters | Implemented and tested. Adding them needs SQL until Phase 8 |
| Database schema and access policies | Implemented and tested on local Postgres. Not yet run on Supabase |
| Sign-in and session handling | Implemented; tested against a stand-in, **not a real Supabase project** |
| Workspace overview: totals, deadlines, new enquiries | Implemented; same limit as sign-in |
| Clients, projects, tasks, team, finance, partnerships, documents | Planned. Tables and policies exist; no screens |
| Studies, survey builder, participants, imports | Planned. Tables and policies exist; no screens |
| Statistics, text analysis, charts | Planned |
| Report builder and exports | Planned |
| Deployment | Blocked: needs Supabase, Vercel and a domain |

**Not ready for production.** See [the roadmap](docs/DEVELOPMENT_ROADMAP.md) and [what we need from the founders](docs/PRD.md#needed-from-the-founders).

## Documentation

[Product](docs/PRD.md) · [Architecture](docs/ARCHITECTURE.md) · [Database](docs/DATABASE_SCHEMA.md) · [API](docs/API_DOCUMENTATION.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Security](docs/SECURITY.md) · [Research governance](docs/RESEARCH_GOVERNANCE.md) · [Roadmap](docs/DEVELOPMENT_ROADMAP.md) · [Testing](docs/TESTING.md) · [Deployment](docs/DEPLOYMENT.md) · [Changelog](docs/CHANGELOG.md)
