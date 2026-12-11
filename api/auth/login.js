import { sql } from "@vercel/postgres";
import { setSession, validEmail, verifyPassword } from "../../lib/auth.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Method not allowed" });
  try {
    const { email, password } = req.body || {};
    const normalized = String(email || "").trim().toLowerCase();
    if (!validEmail(normalized) || typeof password !== "string")
      return res.status(400).json({ ok: false, error: "Enter your email and password." });
    const result = await sql`SELECT id, email, password_hash, credits FROM credit_users WHERE email = ${normalized} LIMIT 1`;
    const user = result.rows[0];
    if (!user || !(await verifyPassword(password, user.password_hash)))
      return res.status(401).json({ ok: false, error: "Incorrect email or password." });
    setSession(res, user.id);
    return res.status(200).json({ ok: true, user: { email: user.email, credits: user.credits } });
  } catch (error) {
    console.error("login:", error);
    return res.status(500).json({ ok: false, error: "Login failed. Check database setup." });
  }
}
