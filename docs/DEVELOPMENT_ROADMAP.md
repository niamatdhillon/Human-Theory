# Roadmap

| Phase | Scope | Status |
|---|---|---|
| 0 Inspection | Repository, tools, compatibility | Done |
| 1 Planning | The documents in this folder | Done; assumptions await founder confirmation |
| 2 Design system | Tokens, type, motion, core components | Done |
| 3 Public website | All pages | Done; content outstanding |
| 4 Auth and database | Schema, policies, sign-in, overview | Built; not yet checked on a real Supabase project |
| 5 Business management | Clients, projects, tasks, team, finance, partnerships | Main screens built; see what is left below |
| 6 Research | Studies, survey builder, participants, consent, imports | Next |
| 7 Analytics | Python worker, statistics, text analysis, charts | Planned |
| 8 Reporting | Report builder, documents, exports, case study screens | Planned; insight publishing is built |
| 9 Integration | Cross-module journeys, notifications | Planned |
| 10 Launch | Security review, performance, deployment | Planned |

## Phase 5, what is left

The screens use plain HTML controls in the brand's styles; shadcn/ui turned out not to be needed.

- Invitations and password reset. Accounts are created in the Supabase dashboard for now.
- Linking a client's login to their organisation from the client page. It needs a row in `organisation_members` for now.
- Editing a task after it is added, task comments, dependencies and notifications.
- Search within lists, activity history and CSV export.

## Phase 6

Study workspace, survey builder with conditions, public survey page with consent, withdrawal, CSV and XLSX import, cleaned versions.

## Phase 7

Worker and job queue, descriptive statistics and cross-tabs, then tests and regression with assumption checks, then text analysis. Every method is checked against published reference values.

## Phase 8

Report builder that separates observations, interpretations and recommendations; PDF and CSV; client release; screens to publish case studies.
