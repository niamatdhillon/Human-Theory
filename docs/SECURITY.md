# Security

## In place

| Control | How |
|---|---|
| Who can see what | Row Level Security on every table, tested per role |
| New accounts | Get a profile and no roles, so they see nothing until someone grants access |
| Role changes | Super Administrator only |
| Deactivation | Takes effect on the next query; a person can't reactivate themselves |
| Session checks | Confirmed with Supabase on every workspace request, in `proxy.ts` and again in the page |
| Audit log | Records who changed which fields, never the values. Nobody can edit it through the app |
| Enquiries | Server validation, hidden trap field, 5 an hour per sender. The IP address is stored only as a keyed hash |
| Browser protections | Content Security Policy, no framing, no MIME sniffing, camera, microphone and location off |
| Secrets | Server only. No credential is sent to the browser |

## Known gaps

1. **Not tested on Supabase.** Policies pass on local Postgres. Run the same suite on a staging project before launch.
2. **Script policy allows inline scripts**, because Next.js inlines its bootstrap. A nonce would close this but make every page dynamic. React escapes all content and no user HTML is rendered.
3. **No CAPTCHA.** If the trap field and rate limit aren't enough, add Cloudflare Turnstile inside `sendEnquiry`.
4. **The rate limit trusts proxy headers.** Correct on Vercel, which sets them. Not safe behind an unknown proxy.
5. **No multi-factor sign-in yet.** Turn it on in Supabase for staff before real data goes in.
6. **No password reset or invitation screens yet.** Use the Supabase dashboard until Phase 5.
7. **File uploads don't exist yet.** The table limits types and size; Phase 8 must also check file contents.
8. **Automatic deletion isn't built.** Retention periods are a founder decision.

## Rules for changes

- Use `asUser` for anything in the workspace. A new `asSystem` call needs a reason in review.
- A new table needs `enable row level security`, explicit grants, a policy and a test. Supabase may grant access to new tables by default, so revoke first. A test fails if a table has no policy.
- Never log personal data.

## Indian data protection

The design aims at the Digital Personal Data Protection Act 2023 and its 2025 Rules: purpose-limited collection, explicit consent, withdrawal and data minimisation. **This is not legal advice and compliance has not been reviewed.** Before collecting real data, have a lawyer confirm notice wording, consent records, retention, breach notification, children's data, grievance contact and cross-border storage, including which Supabase region to use.
