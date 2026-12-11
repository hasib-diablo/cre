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
    const result = await sql`SELECT status FROM credit_claim_ids WHERE claim_id = ${claimId} LIMIT 1`;
    if (!result.rows.length) return res.status(404).json({ ok: false, error: "This claim ID was not found." });
    return res.status(200).json({ ok: true, status: result.rows[0].status });
  } catch (error) {
    console.error("claim status:", error);
    return res.status(500).json({ ok: false, error: "Could not verify claim ID." });
  }
}
