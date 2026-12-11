// Vercel serverless endpoint. Deliberately does not issue credits.
// Connect an approved incentivized-reward provider and persistent database
// before enabling credit awards.
export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  return res.status(200).json({
    ok: true,
    balance: 0,
    rewardSystem: "not_configured",
    message: "Direct visits never grant credits. Verified provider callback required."
  });
}
