# HASIB CREDIT — Email Wallet

Vercel website with email/password registration, login, private wallet balance, and a PostgreSQL-backed user table.

## Deploy

Import this repository into Vercel (Framework Preset: Other). Every push to the connected branch can trigger a redeploy.

## Required database setup

1. In Vercel, add a PostgreSQL database integration that provides the standard `POSTGRES_URL` environment variable.
2. Open the database SQL editor and run the complete contents of `database.sql`.
3. In Project Settings → Environment Variables, add `SESSION_SECRET` with a randomly generated secret of at least 32 characters. Use a different secret for each environment.
4. Redeploy after adding the environment variables.

The app uses `POSTGRES_URL` through `@vercel/postgres`. Without the database and secret, registration/login cannot work.

## Current behavior

- Users register and sign in with email + password.
- Passwords are stored as salted scrypt hashes; session cookie is HttpOnly, Secure, and SameSite=Lax.
- Each new user starts with 0 credits.
- Wallet balance is loaded from the database for the signed-in user.
- 1 credit represents 2 hours of bot runtime.
- Direct visits, frontend actions, and browser redirects do not award credits.

## Reward and bot integration are not enabled yet

A real reward flow requires a provider whose current terms explicitly allow incentivized completions, plus a signed server-to-server completion callback, unique event IDs, and an idempotent database transaction. Do not use a provider that prohibits incentivized traffic, and do not award credits merely because a user returns to the website.

The bot must separately verify the signed-in user's identity and atomically debit credits before starting runtime. This repository does not yet connect to the bot backend or deduct credits.

## Environment variables

- `POSTGRES_URL`: supplied by the connected PostgreSQL integration.
- `SESSION_SECRET`: private random secret, minimum 32 characters.

Never put secrets in frontend code or commit them to Git.
