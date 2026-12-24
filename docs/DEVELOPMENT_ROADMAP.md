# Roadmap

| Phase | Scope | Status |
|---|---|---|
| 0 Inspection | Repository, tools, compatibility | Done |
| 1 Planning | The documents in this folder | Done; assumptions await founder confirmation |
| 2 Design system | Tokens, type, motion, core components | Done for the public site; workspace components follow in Phase 5 |
| 3 Public website | All pages | Done; founder details and content outstanding |
| 4 Auth and database | Schema, policies, sign-in, overview | Built; needs a Supabase project to finish testing |
| 5 Business management | Clients, projects, tasks, team, finance, partnerships | Next |
| 6 Research | Studies, survey builder, participants, consent, imports | Planned |
| 7 Analytics | Python worker, statistics, text analysis, charts | Planned |
| 8 Reporting | Report builder, documents, exports, publishing screens | Planned |
| 9 Integration | Cross-module journeys, notifications | Planned |
| 10 Launch | Security review, performance, deployment | Planned |

## Phase 5, in order

Each step ships with its own tests before the next begins.

1. Workspace shell, shadcn/ui in the brand's tokens, and a shared data table.
2. Team: invitations, roles, activation. Everything else assigns work to people.
3. Clients: records, contacts, interactions, archive, search.
4. Projects: members, milestones, status, activity history.
5. Tasks: assignment, comments, dependencies, notifications.
6. Finance: actual, budget and forecast kept apart; CSV export.
7. Partnerships and an enquiry inbox that can turn an enquiry into a client.

## Phase 6

Study workspace, survey builder with conditions, public survey page with consent, withdrawal, CSV and XLSX import, cleaned versions.

## Phase 7

Worker and job queue, descriptive statistics and cross-tabs, then tests and regression with assumption checks, then text analysis. Every method is checked against published reference values.

## Phase 8

Report builder that separates observations, interpretations and recommendations; PDF and CSV; client release; screens to publish insights and case studies.
