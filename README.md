# Multi-Tenant Notes SaaS (Next.js + Prisma)

This repository is a fully scaffolded multi-tenant Notes SaaS app designed for the assignment. It contains frontend + backend (Next.js API routes) and Prisma schema + seed script for Postgres.

## What is included
- Shared-schema multi-tenancy using `tenantId` on tables.
- JWT-based auth (Admin / Member roles).
- Seed script that creates the required test accounts:
  - admin@acme.test (Admin, tenant: Acme)
  - user@acme.test (Member, tenant: Acme)
  - admin@globex.test (Admin, tenant: Globex)
  - user@globex.test (Member, tenant: Globex)
  Password for seeded users: `password`

- Subscription gating: Free plan limited to 3 notes; Pro plan unlimited.
- Endpoints implemented under `/api/*` with rewrites so root paths like `/notes` and `/health` also work (see `vercel.json`).
- Frontend pages: login + notes list/create/delete + upgrade flow.

## Local setup
1. Copy `.env.example` → `.env` and set `DATABASE_URL` and `JWT_SECRET`.
2. Install deps:
   ```bash
   npm install
   ```
3. Generate Prisma client and run migrations:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
4. Seed the DB:
   ```bash
   npm run seed
   ```
5. Start dev server:
   ```bash
   npm run dev
   ```
6. Open `http://localhost:3000` and login with seeded accounts (password: `password`).

## Deployment (Vercel)
- Push to GitHub and import project on Vercel.
- Add environment variables in Vercel (`DATABASE_URL`, `JWT_SECRET`).
- Deploy. The app uses Next.js serverless API routes and the included `vercel.json` provides helpful rewrites.

## API (high level)
- `GET /health` → `{ "status": "ok" }`
- `POST /auth/login` → `{ token, user }`
- `GET /auth/me` → current user (requires auth)
- `POST /tenants/:slug/upgrade` → admin only (upgrade tenant plan to PRO)
- `POST /tenants/:slug/invite` → admin only (invite/create a user for tenant)
- Notes:
  - `GET /notes`
  - `POST /notes`
  - `GET /notes/:id`
  - `PUT /notes/:id`
  - `DELETE /notes/:id`

All protected endpoints require `Authorization: Bearer <token>`.

## Notes and suggestions
- For production, consider adding refresh tokens, email verification, and billing integration (Stripe).
- Prisma connection caching is implemented for serverless environments.
