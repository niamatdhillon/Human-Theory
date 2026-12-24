# Server interface

There is no public REST API. Pages read through server modules; forms write through Server Actions. A route handler gets added only when something outside the app needs to call it, such as file exports or the analytics worker.

## Database access (`src/server/db.ts`)

| Function | Runs as | Use for |
|---|---|---|
| `asUser(userId, fn)` | The signed-in user, under Row Level Security | Everything in the workspace |
| `asVisitor(fn)` | `anon`: published work only | Public pages |
| `asSystem(fn)` | Table owner, **bypasses Row Level Security** | Server-owned writes that validate their own input. One use today: enquiries |

Each call is one transaction. Always pass values as parameters.

## Actions

| Action | Input | Result |
|---|---|---|
| `sendEnquiry` | `kind`, `name`, `email`, `message`, `consent`; optional `organisation`, `vertical` | `sent`, or `error` with a message, per-field messages and the submitted values |
| `signIn` | `email`, `password` | Redirects to `/workspace`, or an error that doesn't reveal whether the account exists |
| `signOut` | none | Redirects to `/login` |

### Workspace actions (`src/app/workspace/actions.ts`)

Every one goes through `perform` in `src/server/action.ts`: confirm the session, validate with a schema from `src/lib/workspace.ts`, then write with `asUser`. Row Level Security decides whether the write is allowed. It hides rows instead of raising an error, so `must` treats "nothing changed" as a refusal. All return `ok` or `error` with a message and per-field messages.

| Area | Actions |
|---|---|
| Team | `saveMyName`, `savePerson`, `setActive`, `changeRole` |
| Clients | `createClientRecord`, `saveClient`, `addContact`, `removeContact`, `addInteraction` |
| Projects | `createProject`, `saveProject`, `addMember`, `removeMember`, `addMilestone`, `setMilestone` |
| Tasks | `addTask`, `setTaskStatus`, `removeTask` |
| Finance and partnerships | `addMoney`, `setPayment`, `removeMoney`, `addPartnership`, `savePartnership` |
| Enquiries | `setEnquiry`, `enquiryToClient` |
| Publishing | `createPiece`, `savePiece` |

## Reads

| Function | Returns |
|---|---|
| `listPublications({ q, kind, vertical }, limit)` | `{ ok: true, items }` or `{ ok: false }` |
| `getPublication(slug)`, `getCaseStudy(slug)`, `listCaseStudies()`, `listStudies()` | Same shape |
| `getOverview(userId)` | Workspace totals, deadlines and new enquiries for that person |

`{ ok: false }` means "could not tell", and the page says so. It is never shown as an empty list.

## Links that accept parameters

- `/insights?q=&kind=&vertical=` and `/human-research?q=&kind=`
- `/contact?about=general|consulting|research|collaboration&vertical=people|research|brand`

Unknown values are ignored.
