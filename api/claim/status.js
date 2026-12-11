import { sql } from "@vercel/postgres";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Method not allowed" });
  const claimId = String(req.query?.userid || "").trim();
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(claimId))
    return res.status(400).json({ ok: false, error: "Invalid claim ID." });
  try {
    await sql`CREATE TABLE IF NOT EXISTS credit_claim_ids (
      claim_id VARCHAR(64) PRIMARY KEY,
      tcp_user_id BIGINT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'ISSUED' CHECK (status IN ('ISSUED', 'USED', 'EXPIRED')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      used_at TIMESTAMPTZ
    )`;
    // Atomic transition: only the first visit can consume an issued ID.
    const consumed = await sql`UPDATE credit_claim_ids
      SET status = 'USED', used_at = NOW()
      WHERE claim_id = ${claimId} AND status = 'ISSUED'
      RETURNING status`;
    if (consumed.rows.length) return res.status(200).json({ ok: true, status: "USED", firstUse: true });
    const existing = await sql`SELECT status FROM credit_claim_ids WHERE claim_id = ${claimId} LIMIT 1`;
    if (!existing.rows.length) return res.status(404).json({ ok: false, error: "This claim ID was not found." });
    return res.status(409).json({ ok: false, status: existing.rows[0].status, error: "This one-time claim ID has already been used." });
  } catch (error) {
    console.error("claim status:", error);
    return res.status(500).json({ ok: false, error: "Could not verify claim ID." });
  }
}
