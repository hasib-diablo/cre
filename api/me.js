import { getUser } from "../lib/auth.js";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") return res.status(405).json({ ok: false, error: "Method not allowed" });
  try {
    const user = await getUser(req);
    if (!user) return res.status(401).json({ ok: false, error: "Please log in." });
    return res.status(200).json({ ok: true, user: { email: user.email, credits: user.credits, runtimeHours: Number(user.credits) * 2 } });
  } catch (error) {
    console.error("me:", error);
    return res.status(500).json({ ok: false, error: "Could not load wallet." });
  }
}
