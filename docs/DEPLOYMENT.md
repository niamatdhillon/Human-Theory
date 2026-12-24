# Deployment

Not deployed yet. These steps are written from the design and haven't been carried out.

1. **Create a Supabase project** in the region your data protection advice recommends. Turn off public sign-ups under Authentication.
2. **Apply the schema.** Set `DATABASE_URL` to the *session* or *direct* connection string and run `npm run db:migrate`. Never apply `supabase/local-shim.sql`.
3. **Create the first administrator.** Invite the person from the Supabase dashboard, then run in the SQL editor:

   ```sql
   insert into user_roles (profile_id, role_key)
   select id, 'super_admin' from auth.users where email = 'the address you invited';
   ```
4. **Create a Vercel project** and set the variables below.
5. **Check on staging** before using real data: sign in as each role, confirm a client sees only its own organisation, send an enquiry, confirm it appears in the workspace.
6. **Turn on** point-in-time recovery or scheduled backups in Supabase, and restore one to prove it works.

| Variable | Secret | Notes |
|---|---|---|
| `DATABASE_URL` | Yes | Transaction pooler string for the running app |
| `SUPABASE_URL` | No | |
| `SUPABASE_PUBLISHABLE_KEY` | No | Never the service-role key; the app doesn't use one |
| `ENQUIRY_HASH_SECRET` | Yes | `openssl rand -hex 32` |
| `SITE_URL` | No | Needed when building as well as running |

Leave `HT_LOCAL_DB` unset. Without `DATABASE_URL`, the site says the form isn't connected; it never pretends to send.

## Before launch

- [ ] Founder details, registered name, privacy contact and retention periods added
- [ ] Privacy notice reviewed by a lawyer
- [ ] Access tests run on staging
- [ ] Multi-factor sign-in on for staff
- [ ] Trade mark status confirmed before using ®
