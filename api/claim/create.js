import { sql } from "@vercel/postgres";
import { randomBytes, timingSafeEqual } from "node:crypto";

function authorized(req) {
  const expected = process.env.TCP_CREDIT_SHARED_SECRET || "";
  const supplied = String(req.headers["x-tcp-credit-secret"] || "");
  if (expected.length < 32 || supplied.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(supplied), Buffer.from(expected));
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Method not allowed" });
  if (!authorized(req)) return res.status(403).json({ ok: false, error: "Forbidden" });
  const tcpUserId = Number(req.body?.tcpUserId);
  if (!Number.isSafeInteger(tcpUserId) || tcpUserId <= 0)
    return res.status(400).json({ ok: false, error: "Invalid TCP user ID." });
  try {
    await sql`CREATE TABLE IF NOT EXISTS credit_claim_ids (
      claim_id VARCHAR(64) PRIMARY KEY,
      tcp_user_id BIGINT NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'ISSUED' CHECK (status IN ('ISSUED', 'USED', 'EXPIRED')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      used_at TIMESTAMPTZ
    )`;
    let claimId;
    for (let attempt = 0; attempt < 5; attempt++) {
      const candidate = randomBytes(18).toString("base64url");
      try {
        await sql`INSERT INTO credit_claim_ids (claim_id, tcp_user_id) VALUES (${candidate}, ${tcpUserId})`;
        claimId = candidate;
        break;
      } catch (error) {
        if (error.code !== "23505") throw error;
      }
    }
    if (!claimId) throw new Error("Could not allocate a unique claim ID.");
    const base = (process.env.NEXT_PUBLIC_CREDIT_SITE_URL || "https://diablo-tcp-creadit.vercel.app").replace(/\/$/, "");
    return res.status(201).json({ ok: true, claimId, url: base + "/?userid=" + encodeURIComponent(claimId) });
  } catch (error) {
    console.error("claim create:", error);
    return res.status(500).json({ ok: false, error: "Could not create a claim ID. Check the Vercel Postgres connection." });
  }
}
