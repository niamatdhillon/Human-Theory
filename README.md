<p align="center">
  <img src="docs/images/hero.webp" alt="Human Theory homepage: Humans are complicated. Business is, too." width="100%">
</p>

<h1 align="center">HUMAN THEORY</h1>

<p align="center">
  <strong>Behaviour is business.</strong><br>
  Behavioural intelligence. Human research. Business strategy.
</p>

<p align="center">
  <a href="#three-verticals">Verticals</a> ·
  <a href="#the-platform">Platform</a> ·
  <a href="#design">Design</a> ·
  <a href="#run-it-locally">Run it</a> ·
  <a href="#documentation">Documentation</a>
</p>

---

## What is Human Theory?

**We study people to understand business.**

A strategy is a guess about what people will do. So is a reorganisation, a price, a campaign and a job offer. Human Theory exists to make those guesses better.

It is a behavioural intelligence and consulting venture that combines organisational psychology, consumer research and data science. This repository holds its public website and the foundations of the private platform that will run the business.

## Three verticals

| | The question | What it covers |
|---|---|---|
| **People Intelligence** | *What is it like to work here?* | Culture, engagement, leadership, trust, team dynamics |
| **Human Research** | *Why do people do that?* | Decisions, identity, social and digital behaviour, workplace trends |
| **Brand Intelligence** | *What do they really think of us?* | Perception, trust, loyalty, reputation, purchase motivation |

<img src="docs/images/verticals.webp" alt="Three interactive panels for People Intelligence, Human Research and Brand Intelligence" width="100%">

## The approach

**Observe → Research → Analyse → Interpret → Transform**

On the homepage, one crowd of dots reorganises itself through all five steps as you scroll.

<img src="docs/images/approach.webp" alt="The Interpret step, where the crowd of dots forms an eye" width="100%">

## The platform

| Area | Scope | Status |
|---|---|---|
| **Website** | Services, research, insights, case studies, contact | Built |
| **Data and access** | 39 tables, seven roles, client isolation, audit log | Built |
| **Workspace** | Enquiries, clients, projects, tasks, team, finance, partnerships | Built, not yet checked on Supabase |
| **Publishing** | Write, publish and withdraw insights | Built |
| **Research** | Studies, survey builder, consent, participants, datasets | Next |
| **Analytics** | Statistics, text analysis, visualisation | Planned |
| **Reporting** | Report builder, documents, exports, client release | Planned |

In active development and not yet ready for production. See the [roadmap](docs/DEVELOPMENT_ROADMAP.md).

## Principles

- **Show the working.** Observations, interpretations and recommendations are kept apart.
- **Nothing invented.** No made-up clients, testimonials, findings or statistics. Empty pages say they are empty.
- **Consent first.** A survey can't be published without participant information and a consent statement.
- **Evidence or silence.** Ethics approval, research limits and client outcomes can't be recorded or published without their supporting details.

The database enforces the last two. Human Theory isn't a clinical psychology service and doesn't offer diagnosis or treatment.

## Design

Digital brutalism, Y2K futurism and editorial type, with a sense of humour.

<img src="docs/images/people.webp" alt="People Intelligence page in electric blue, acid lime and ink" width="100%">

| Electric Blue | Acid Lime | Warm White | Ink Black |
|:---:|:---:|:---:|:---:|
| `#233BFF` | `#C9FF38` | `#F5F3EC` | `#151515` |

- **Type:** Archivo, set wide and heavy, answered by Instrument Serif Italic.
- **The crowd:** thousands of dots following simple rules, with a few that refuse to.
- **The watcher:** a starburst whose eyes follow you. We study people; it studies you back.
- **Motion with manners:** every animation can be paused, and the site respects reduced-motion settings.

## Built with

| Layer | Technology |
|---|---|
| Interface | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Motion, Canvas 2D |
| Data | PostgreSQL with Row Level Security, Supabase, PGlite for local development |
| Quality | Vitest, Playwright, axe accessibility checks |

## Run it locally

Requires Node.js 22 or later. No Docker or accounts needed.

```bash
git clone https://github.com/niamatdhillon/Human-Theory.git
cd Human-Theory
npm install
cp .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). A local database is created on first use.

| Command | Purpose |
|---|---|
| `npm run demo` | Run with clearly labelled demo data, in a separate database |
| `npm run check` | Types, lint, unit and database tests |
| `npm run build` | Production build |
| `npm run test:e2e` | Browser tests, after a build. Requires Google Chrome |
| `npm run db:migrate` | Apply migrations to a hosted database |

Stop one local server before starting another: each local database can be open only once.

## Documentation

| Product and design | Engineering | Trust and delivery |
|---|---|---|
| [Product requirements](docs/PRD.md) | [Architecture](docs/ARCHITECTURE.md) | [Security](docs/SECURITY.md) |
| [Design system](docs/DESIGN_SYSTEM.md) | [Database schema](docs/DATABASE_SCHEMA.md) | [Research governance](docs/RESEARCH_GOVERNANCE.md) |
| [Roadmap](docs/DEVELOPMENT_ROADMAP.md) | [Server interface](docs/API_DOCUMENTATION.md) | [Deployment](docs/DEPLOYMENT.md) |
| [Changelog](docs/CHANGELOG.md) | [Testing](docs/TESTING.md) | |

---

<p align="center">
  <strong>Humans are complicated. Business is, too.</strong><br>
  <em>Let's figure it out.</em>
</p>
