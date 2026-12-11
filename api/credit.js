import { getUser } from "../lib/auth.js";
// Returns the signed-in user's balance only. This endpoint never grants credits.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Method not allowed" });
  try {
    const user = await getUser(req);
    if (!user) return res.status(401).json({ ok: false, error: "Please log in." });
    return res.status(200).json({ ok: true, balance: Number(user.credits), runtimeHours: Number(user.credits) * 2 });
  } catch (error) {
    console.error("credit:", error);
    return res.status(500).json({ ok: false, error: "Could not load credit balance." });
  }
}
