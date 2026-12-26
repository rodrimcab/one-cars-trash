# one-cars-trash

_...is another car's treasure._

Two-sided marketplace for used car parts. Buyers search published parts or post what they need, and local sellers (_hueseras_) send them quotes. The pilot market is Santa Ana, El Salvador.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, PostgreSQL on Neon, Drizzle ORM, Better Auth, Zod and Vercel.

## Getting started

Requires Node.js 24, a [Neon](https://neon.com) database and a Google OAuth client.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run db:migrate
npm run dev
```

In the Google Cloud Console, add this authorized redirect URI to the OAuth client: `http://localhost:3000/api/auth/callback/google`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Build and serve for production |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate route types and run TypeScript |
| `npm run db:generate` | Create a migration from schema changes |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:studio` | Browse the database |

## Structure

```
drizzle/          SQL migrations
src/app/          Routes (URLs are in Spanish)
src/components/   Shared components; ui/ holds shadcn/ui
src/db/           Drizzle client and schema
src/lib/          Auth, session and environment helpers
```

## Deployment

Import the repository in Vercel and set the variables from `.env.example`, with `BETTER_AUTH_URL` pointing to the production origin. Add `<BETTER_AUTH_URL>/api/auth/callback/google` to the Google OAuth client, and run `npm run db:migrate` against the production database.
