# Product requirements

Human Theory is a behavioural intelligence and business consulting venture. One application serves two audiences: a public website, and a private workspace used to run the business.

**Philosophy:** We study people to understand business.
**Not:** a clinical psychology service. Nothing in the product offers diagnosis or treatment.

## Audiences and jobs

| Who | What they need |
|---|---|
| Prospective client | Understand what each vertical does, what they would receive, and start a conversation |
| Researcher or institution | Judge how the research is governed; propose a collaboration |
| Reader | Find and trust published work: method, sample and limits next to the finding |
| Founder or team member | Run clients, projects, tasks, studies, reports and money in one place |
| Client contact | See their own project status and released reports, and nothing else |
| Survey participant | Know what is collected and why, consent, answer, withdraw |

## Verticals

| Vertical | Question it answers | Deliverables |
|---|---|---|
| People Intelligence | What is it like to work here, and what is that doing to the business? | Organisational health, engagement, culture audit, leadership perception, workplace experience, improvement strategy |
| Human Research | How do people think, decide and behave? | Publications, Human Index reports, datasets, insight reports, partnerships |
| Brand Intelligence | What do people believe about this brand, and how does that change what they do? | Perception audit, trust report, reputation analysis, behaviour study, positioning, audience intelligence |

## Rules that override everything else

No invented clients, testimonials, participants, findings, statistics, partnerships or credentials. Where the database can enforce a rule, it does: see [RESEARCH_GOVERNANCE.md](RESEARCH_GOVERNANCE.md).

## Assumptions

Each is cheap to change now and expensive later. Correct any that are wrong.

1. Accounts are **invite-only**. There is no public sign-up.
2. The default currency is INR. Amounts are stored in paise as integers.
3. A person can hold more than one role.
4. Only a Super Administrator grants roles. Neither co-founder role can, so one founder should also hold Super Administrator.
5. The CEO role writes finance; the COO role reads it. The COO role edits all research and records ethics decisions; the CEO role reads research.
6. Project Managers see client records but not finance.
7. Clients see a project's name, status, milestones, released reports and files marked client-visible. They never see tasks, budgets, participants or raw data.
8. English is the only language at launch.
9. Participants are pseudonymous. If a study needs contact details, they belong in a separately restricted table that does not exist yet.

## Needed from the founders

| Item | Blocks |
|---|---|
| Names, biographies, verified credentials, photographs | Founding team section |
| **Trade mark status.** The brief writes HUMAN THEORY®. In India it is an offence to represent an unregistered mark as registered (Trade Marks Act 1999, s. 107), so the site omits ® | Using the symbol |
| Registered business name, address, public contact email | Privacy notice, footer |
| Named person for privacy requests and grievances | Privacy notice; taking real enquiries |
| Supabase project (URL, publishable key, connection string) | Sign-in, hosted data |
| Domain and Vercel account | Deployment |
| Email provider and sending domain | Enquiry notifications, invitations |
| How long to keep enquiries, participant data and financial records | Automatic deletion |
| Which ethics committee or review route will be used | Any study involving people |
| Confirmation of assumptions 1 to 9 | Phase 5 onwards |
