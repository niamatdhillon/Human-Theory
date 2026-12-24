# Database schema

39 tables in `public`, defined by the files in `supabase/migrations`. Helper functions live in `app`, which is not exposed through the Supabase Data API. `ops.migrations` records what has been applied.

## Entity relationships

Lines are labelled with the foreign key. Authorship columns such as `created_by` are left out for readability.

### Identity

```mermaid
erDiagram
  users ||--o{ profiles : id
  roles ||--o{ role_permissions : role_key
  permissions ||--o{ role_permissions : permission_key
  profiles ||--o{ user_roles : profile_id
  roles ||--o{ user_roles : role_key
  profiles ||--o{ team_members : profile_id
  organisations ||--o{ organisation_members : organisation_id
  profiles ||--o{ organisation_members : profile_id
```

### Operations

```mermaid
erDiagram
  organisations ||--o{ clients : organisation_id
  profiles |o--o{ clients : owner_id
  organisations ||--o{ partnerships : organisation_id
  profiles |o--o{ partnerships : owner_id
  organisations ||--o{ contacts : organisation_id
  organisations ||--o{ interactions : organisation_id
  clients |o--o{ projects : client_id
  profiles |o--o{ projects : owner_id
  projects ||--o{ project_members : project_id
  profiles ||--o{ project_members : profile_id
  projects ||--o{ milestones : project_id
  projects ||--o{ tasks : project_id
  milestones |o--o{ tasks : milestone_id
  profiles |o--o{ tasks : assignee_id
  tasks ||--o{ task_dependencies : task_id
  tasks ||--o{ task_dependencies : depends_on_id
  tasks ||--o{ task_comments : task_id
  projects |o--o{ financial_records : project_id
  profiles ||--o{ notifications : profile_id
```

### Research and output

```mermaid
erDiagram
  projects |o--o{ research_studies : project_id
  profiles |o--o{ research_studies : lead_id
  research_studies ||--o{ study_members : study_id
  profiles ||--o{ study_members : profile_id
  research_studies ||--o{ research_questions : study_id
  research_studies ||--o{ surveys : study_id
  surveys ||--o{ survey_questions : survey_id
  research_studies ||--o{ participants : study_id
  participants ||--o{ consent_records : participant_id
  surveys |o--o{ consent_records : survey_id
  surveys ||--o{ responses : survey_id
  participants ||--o{ responses : participant_id
  responses ||--o{ response_answers : response_id
  survey_questions ||--o{ response_answers : question_id
  research_studies ||--o{ datasets : study_id
  datasets ||--o{ dataset_versions : dataset_id
  dataset_versions |o--o{ dataset_versions : parent_id
  dataset_versions ||--o{ analyses : dataset_version_id
  analyses ||--o{ analysis_results : analysis_id
  projects ||--o{ reports : project_id
  research_studies |o--o{ reports : study_id
  research_studies |o--o{ publications : study_id
  projects |o--o{ case_studies : project_id
  projects |o--o{ documents : project_id
  research_studies |o--o{ documents : study_id
  documents |o--o{ documents : supersedes_id
```

`audit_logs` and `enquiries` deliberately reference nothing: a log entry must outlive the record it describes, and an enquirer is not a client.

`listed_studies` is a view. It shows visitors the public summary and ethics status of studies marked `is_listed`, and nothing else.

## Differences from the entity list in the brief

| Brief | Here | Why |
|---|---|---|
| `users` | `auth.users` | Supabase owns logins; `profiles` extends it |
| `responses` | `responses` and `response_answers` | One submission holds many answers |
| (not listed) | `enquiries`, `contacts`, `interactions`, `case_studies` | Required by the contact form, client records and Our Work page |
| (not listed) | `study_members`, `organisation_members` | Research and client access are granted per study and per organisation |
| (not listed) | `task_dependencies`, `task_comments` | Required by Module C |

## Rules the database enforces

- Ethics status cannot be `approved` or `exempt` without naming the body and reference.
- A survey cannot be published without participant information and a consent statement.
- Dataset versions cannot be changed. A cleaned version must point at its source.
- An analysis result must state sample size and missing count.
- Papers and industry reports cannot be published without method and limitations.
- A case study needs client approval to publish, and evidence to state an outcome.
- Actual, budget and forecast money are separate values of a required column.
- Participants have no name, email or phone column.

## Role and permission matrix

| Permission | Super Admin | CEO | COO | Research Lead | Analyst | Project Manager | Client |
|---|---|---|---|---|---|---|---|
| Grant and revoke roles (`roles.manage`) | Yes |  |  |  |  |  |  |
| Edit team profiles and allocations (`team.manage`) | Yes | Yes | Yes |  |  |  |  |
| See all client records (`clients.read`) | Yes | Yes | Yes |  |  | Yes |  |
| Create, edit and archive clients (`clients.write`) | Yes | Yes | Yes |  |  |  |  |
| Read and triage website enquiries (`enquiries.manage`) | Yes | Yes | Yes |  |  |  |  |
| See every project (`projects.read_all`) | Yes | Yes | Yes |  |  |  |  |
| Create projects (`projects.create`) | Yes | Yes | Yes |  |  |  |  |
| Edit every project (`projects.write_all`) | Yes | Yes | Yes |  |  |  |  |
| See financial records (`finance.read`) | Yes | Yes | Yes |  |  |  |  |
| Edit financial records (`finance.write`) | Yes | Yes |  |  |  |  |  |
| Manage partnerships (`partnerships.manage`) | Yes | Yes | Yes |  |  |  |  |
| See every study (`research.read_all`) | Yes | Yes | Yes |  |  |  |  |
| Create studies (`research.create`) | Yes | Yes | Yes | Yes |  |  |  |
| Edit every study (`research.write_all`) | Yes |  | Yes |  |  |  |  |
| Record an ethics decision against a study (`ethics.record`) | Yes |  | Yes |  |  |  |  |
| Release a report to a client (`reports.release`) | Yes | Yes | Yes |  |  |  |  |
| Publish insights and case studies (`publications.manage`) | Yes | Yes | Yes | Yes |  |  |  |
| Read the audit log (`audit.read`) | Yes | Yes | Yes |  |  |  |  |

Roles with few entries work by assignment. Project owners and members, and study leads and members, reach the records they are assigned to; editing needs ownership or `can_edit`. Anyone can update a task assigned to them. Clients reach their own organisation's projects, milestones, released reports and client-visible files.

## Retention

`research_studies.retention_until` stores the agreed date. Nothing deletes on that date yet; the periods are a founder decision. Deleting a participant also deletes their consent, responses and answers. It does **not** reach dataset files already derived from them, which Phase 6 must handle.
