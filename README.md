# one-cars-trash

_...is another car's treasure._

Two-sided marketplace for used car parts. Buyers search published parts or post what they need, and local sellers (_hueseras_) send them quotes. The pilot market is Santa Ana, El Salvador.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, PostgreSQL on Neon, Drizzle ORM, Better Auth, Zod and Vercel.

## Getting started

Requires Node.js 24, [pnpm](https://pnpm.io/installation), a [Neon](https://neon.com) database and a Google OAuth client.

```bash
pnpm install
cp .env.example .env.local   # then fill in the values
pnpm db:migrate
pnpm dev
```

In the Google Cloud Console, add this authorized redirect URI to the OAuth client: `http://localhost:3000/api/auth/callback/google`.

## Scripts

| Script | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` / `pnpm start` | Build and serve for production |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Generate route types and run TypeScript |
| `pnpm db:generate` | Create a migration from schema changes |
| `pnpm db:migrate` | Apply pending migrations |
| `pnpm db:studio` | Browse the database |

## Structure

```
drizzle/          SQL migrations
src/app/          Routes (URLs are in Spanish)
src/components/   Shared components; ui/ holds shadcn/ui
src/db/           Drizzle client and schema
src/lib/          Auth, session, validation and environment helpers
```

## Deployment

Import the repository in Vercel and set the variables from `.env.example`, with `BETTER_AUTH_URL` pointing to the production origin. Add `<BETTER_AUTH_URL>/api/auth/callback/google` to the Google OAuth client, and run `pnpm db:migrate` against the production database.

## Data credits

The list of makes and models is adapted from [@meterapp/vehicle-db](https://github.com/MeterApp/vehicle-db), © MeterApp and contributors, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), which includes data from the sources listed in its [DATA-LICENSE.md](https://github.com/MeterApp/vehicle-db/blob/main/DATA-LICENSE.md), each under its own terms. Changes: reduced to makes likely to be seen in El Salvador, cleaned up, and completed by hand.
