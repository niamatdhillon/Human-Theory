# Testing

| Suite | Command | Covers |
|---|---|---|
| Unit | `npm test` | Enquiry validation, filters, shape generation |
| Database | `npm test` | Access per role, client isolation, research rules, audit log, rate limiting under parallel requests |
| Browser | `npm run build`, then `npm run test:e2e` | Journeys; plus overflow, console errors and WCAG 2.2 AA checks on 11 public and 9 workspace pages at three sizes |

Database tests run on a real Postgres engine (PGlite) and act as each user, so a broken policy fails a test. This was checked by breaking three policies on purpose; each was caught.

Browser tests use a separate database of labelled demo data and a **stand-in for Supabase Auth**. They prove our side of sign-in, not Supabase's.

The journeys were also run once over the driver used with a hosted database (`postgres`), against PGlite behind a network socket. That found a stall the local driver can't show. It isn't part of the regular suite, and it still isn't Supabase.

## The journeys in the brief

| Journey | Status |
|---|---|
| 1 Sign in | Tested against the stand-in. Accounts are by invitation, so there is no registration |
| 2 to 4 Create client and project, assign member | Tested in the browser, through to the assigned person finishing a task |
| 5 to 8 Create study, publish survey, submit, store | Rules partly tested in the database; no screens yet |
| 9 and 10 Analyse, generate report | Not started |
| 11 Client opens their report | Access tested in the database; no screen yet |

## Not covered

- A real Supabase project
- Safari, Firefox and physical phones
- Screen readers. Automated checks find only some accessibility problems
- Frame rate at 60 Hz: the development machine was capped at 30 fps on every page, including static ones
- Load
