# Architecture

A modular monolith: one Next.js application, one Postgres database, and later one separate Python process for statistics.

```mermaid
flowchart LR
  V[Visitor] --> P[Public site]
  C[Client] --> W[Workspace]
  S[Staff] --> W
  subgraph Next.js on Vercel
    P --> M[Server modules<br/>validation, business rules]
    W --> M
  end
  M -->|SQL as the signed-in user| DB[(Postgres on Supabase<br/>Row Level Security)]
  W -->|session| A[Supabase Auth]
  M -. phase 8 .-> F[(Supabase Storage)]
  DB <-. phase 7: job queue .-> Y[Python analytics worker]
  Y -.-> F
```

## Layers

| Layer | Location | Rule |
|---|---|---|
| Routes | `src/app` | Compose; no SQL |
| Interface | `src/components` | Server components unless they need interaction |
| Validation | `src/lib` | Pure, shared by browser, server and tests |
| Server modules | `src/server` | The only code that talks to the database. Marked `server-only` |
| Schema and policies | `supabase/migrations` | The final word on who can see what |

## Decisions

**1. Server code speaks SQL, not the Supabase Data API.**
Queries run through `asUser`, which opens a transaction, switches to the `authenticated` role and sets the user's id, so Row Level Security applies exactly as it would through Supabase.
*Gain:* real multi-table transactions, and the same code and policies run in tests and offline.
*Cost:* a connection string has to be kept secret, and no automatic TypeScript types from Supabase.

**2. The database is the authority on permissions.**
Interface checks only decide what to show. A missed check in a page yields an empty result, not a leak.

**3. Permissions, not role names.**
Policies ask `app.has_permission('finance.read')`. Changing what a role may do is a data change, not a rewrite.

**4. Local development uses PGlite** (Postgres compiled to WebAssembly).
No Docker needed. It is opt-in through `HT_LOCAL_DB` and refused on Vercel. *Cost:* Supabase Auth and Storage are not included.

**5. Analytics will be a worker, not an endpoint.**
Statistical jobs outlast web requests. The app inserts a `queued` analysis; the worker claims it, reads an immutable dataset version, and writes results with sample size, missing count and limitations. Nothing in the web app computes statistics.

**6. Motion for React and Canvas 2D; no GSAP or Three.js yet.**
The hero crowd and the scroll sequence are one Canvas 2D engine. CSS `position: sticky` does the pinning. Adding GSAP or Three.js now would send visitors code that nothing uses. Revisit if a scene needs real depth or a long scrubbed timeline.

**7. shadcn/ui starts in Phase 5.**
It earns its place in tables, comboboxes and dialogs. The public site has none.

**8. TypeScript is pinned to 6.0.**
Version 7 is current, but `eslint-config-next` 16 supports only versions below 6.1. ESLint is held at 9 for the same family of plugins.

## Navigation

```mermaid
flowchart TD
  H[Home] --> AB[About]
  H --> PI[People Intelligence]
  H --> HR[Human Research]
  H --> BI[Brand Intelligence]
  H --> IN[Insights] --> PU[Publication]
  H --> WK[Our Work] --> CS[Case study]
  H --> CO[Contact]
  H --> LG[Client login] --> WS[Workspace]
  WS -.-> OPS[Clients, Projects, Tasks, Team, Finance, Partnerships, Documents]
  WS -.-> RS[Studies, Surveys, Participants, Datasets, Analyses]
  WS -.-> RP[Reports, Publishing]
```
Dotted lines are planned.

## Module dependencies

```mermaid
flowchart LR
  ID[Identity and permissions] --> ORG[Organisations and clients]
  ORG --> PRJ[Projects]
  PRJ --> TSK[Tasks]
  PRJ --> FIN[Finance]
  PRJ --> DOC[Documents]
  ORG --> PAR[Partnerships]
  PRJ --> STU[Studies]
  STU --> SUR[Surveys] --> RSP[Consent and responses]
  RSP --> DAT[Datasets]
  DAT --> ANA[Analyses]
  ANA --> REP[Reports]
  DOC --> REP
  REP --> PUB[Publications]
```
This is also the build order: nothing depends on a module to its right.

## Technical risks

| Risk | Response |
|---|---|
| Client data crossing organisations | Policies in the database; isolation tests; tests checked by deliberately breaking policies |
| Small samples identifying individual employees | Needs a minimum group size before People Intelligence results are shown. **Must be settled before Phase 7** |
| Free-text answers containing names | Review step before text is analysed or quoted (Phase 6) |
| Visual richness hurting speed | One canvas per view, paused off screen, capped particle count |
| Serverless functions exhausting connections | Transaction pooler with prepared statements off |
| PGlite differing from hosted Postgres | Re-run the access suite against a Supabase staging project before launch |
