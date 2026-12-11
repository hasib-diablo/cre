import { sql } from "@vercel/postgres";
import { hashPassword, setSession, validEmail } from "../../lib/auth.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Method not allowed" });
  try {
    const { email, password } = req.body || {};
    const normalized = String(email || "").trim().toLowerCase();
    if (!validEmail(normalized)) return res.status(400).json({ ok: false, error: "Enter a valid email address." });
    if (typeof password !== "string" || password.length < 8 || password.length > 200)
      return res.status(400).json({ ok: false, error: "Password must be 8–200 characters." });
    const exists = await sql`SELECT id FROM credit_users WHERE email = ${normalized} LIMIT 1`;
    if (exists.rows.length) return res.status(409).json({ ok: false, error: "An account with this email already exists." });
    const passwordHash = await hashPassword(password);
    const created = await sql`INSERT INTO credit_users (email, password_hash, credits) VALUES (${normalized}, ${passwordHash}, 0) RETURNING id, email, credits`;
    const user = created.rows[0];
    setSession(res, user.id);
    return res.status(201).json({ ok: true, user: { email: user.email, credits: user.credits } });
  } catch (error) {
    console.error("register:", error);
    return res.status(500).json({ ok: false, error: "Account creation failed. Check database setup." });
  }
}
