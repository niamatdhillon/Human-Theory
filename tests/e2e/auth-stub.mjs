// Test stand-in for the two Supabase Auth endpoints the app calls. It proves our
// side of sign-in, not Supabase's. Never used outside the end-to-end tests.
import { createServer } from "node:http";

const users = { "ceo@example.test": 1, "client@example.test": 2, "norole@example.test": 3, "admin@example.test": 4, "analyst@example.test": 5, "coo@example.test": 6 };
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const user = (email) => ({ id: `00000000-0000-4000-8000-00000000000${users[email]}`, aud: "authenticated", role: "authenticated", email, app_metadata: {}, user_metadata: {}, created_at: new Date(0).toISOString() });

createServer(async (req, res) => {
  const send = (code, body) => { res.writeHead(code, { "content-type": "application/json" }); res.end(body ? JSON.stringify(body) : ""); };
  const path = new URL(req.url, "http://x").pathname;
  if (path === "/health") return send(200, { ok: true });
  if (path === "/auth/v1/token") {
    let raw = ""; for await (const chunk of req) raw += chunk;
    const { email, password } = JSON.parse(raw || "{}");
    if (!users[email] || password !== "test-only-password") return send(400, { code: "invalid_credentials", message: "Invalid login credentials" });
    const exp = Math.floor(Date.now() / 1000) + 3600;
    return send(200, { access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user(email).id, email, exp })}.stub`, token_type: "bearer", expires_in: 3600, expires_at: exp, refresh_token: "stub", user: user(email) });
  }
  if (path === "/auth/v1/user") {
    try { return send(200, user(JSON.parse(Buffer.from(req.headers.authorization.split(".")[1], "base64url")).email)); } catch { return send(401, { message: "bad token" }); }
  }
  if (path === "/auth/v1/logout") return send(204);
  send(404, { message: "not stubbed" });
}).listen(3199, "127.0.0.1");
