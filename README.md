# HASIB CREDIT — Vercel starter

A small wallet landing page. Direct visits never grant credits.

## Deploy
1. Import this GitHub repository in Vercel.
2. Keep the default framework setting (Other) and deploy. No build command is needed.
3. The wallet preview will be available at the deployed domain.

## Important
This is a safe starter/preview, not a live reward wallet yet:
- It always shows 0 credits.
- It does not trust browser redirects or localStorage.
- A real wallet needs an approved incentivized-reward provider, a verified server-to-server completion callback, user identity, and persistent database.
- Do not put provider API keys in frontend code. Store secrets in Vercel Environment Variables.
- Only enable awards after checking the provider's current terms and callback signature.
- Intended conversion: 1 credit = 2 hours of bot runtime.
