@AGENTS.md

# one-cars-trash

...is another car's treasure. Two-sided marketplace for used car parts: buyers search published parts or post what they need, and sellers (_hueseras_, local salvage yards) send them quotes.

Personal portfolio project, built by one person in their free time. If it earns money later, even better. Pilot market: Santa Ana, El Salvador.

## Main flow

1. The buyer types the part into a single search box.
2. If there are results, they view the part and contact the seller on WhatsApp (`wa.me` link).
3. If there are none, that same search becomes a part request.
4. Sellers who handle that make see the request and send a quote: price, photo and condition.
5. The buyer compares quotes and opens WhatsApp with the one they prefer.
6. The seller can publish a quote that did not sell as a listing. This is how the catalog fills up.

Users: buyer, seller and admin.

## Domain vocabulary

Use these names in code, database tables and docs. The Spanish terms are for UI text only.

| Code | UI (Spanish) | Meaning |
| --- | --- | --- |
| `buyer` | comprador | Looks for a part |
| `seller` | vendedor, huesera | Quotes and publishes parts |
| `admin` | administrador | Moderates the marketplace |
| `partRequest` | pedido | What a buyer needs. Never just `request`, which clashes with HTTP requests |
| `quote` | cotización | A seller's offer on a part request |
| `listing` | publicación | A part published in the catalog |
| `part` | pieza, repuesto | The car part itself |
| `make`, `model`, `year`, `side` | marca, modelo, año, lado | What identifies a part |
| `condition` | estado | Physical state of the part |
| `department` | departamento | Groups municipalities |
| `municipality` | municipio | Location, the finest level of detail for now. Uses the 262 traditional names, not the 44 from the 2024 reform |

## Stack

Core:

- Next.js 16 (App Router) and TypeScript
- Tailwind CSS and shadcn/ui
- PostgreSQL on Neon
- Drizzle ORM, stable release (not v1 while it is a release candidate)
- `pg_trgm` for typo-tolerant search
- Better Auth, starting with Google
- Zod for validation
- Vercel for hosting

Later, once the basics work:

- Cloudflare R2 for photos
- AI SDK: free text to make, model, year, part and side (`generateText` with `Output.object`; `generateObject` is deprecated)
- Vitest and Playwright
- GitHub Actions
- Sentry
- Phone verification code (Better Auth plugin)

## Build order

A tentative direction, not a commitment. It can change as the project teaches us more.

1. Project foundation: Next.js, shadcn/ui, Neon, Drizzle, Better Auth and first deployment.
2. Part requests and quotes.
3. Simple admin panel.
4. Search and listings, reusing the data from quotes.
5. Photos, AI, tests and CI.

## Out of scope for now

- Payments, shipping, commissions and in-app chat
- Native app
- WebSockets or SSE: poll for new quotes every 15 to 20 seconds
- PostGIS: the municipality is enough for now
- WhatsApp API: `wa.me` links only

## Rules

- Everything in the repository is in English: code, comments, docs, branches, commits and pull requests, even when the conversation is in Spanish. The only exception is what users see: UI text and public URLs are in Spanish.
- Design for mobile first. A seller should be able to send a quote in about 20 seconds.
- Validate all user input on the server with Zod.
- Check permissions on the server; hiding buttons is not enough.
- Never show phone numbers on public pages or to signed-out users.
- Never commit `.env` files or secrets. Keep `.env.example` free of real values.
- Always change the schema through Drizzle migrations.
- Check current documentation (Context7, if available) before using a library's API.

## Design

Modern and plain: lots of space, large text and few elements. Every screen follows it, on phones and on desktop.

- Colors, radius and font come from the tokens in `src/app/globals.css`. Never hardcode a color. Geist is the only font.
- Light gray page, white cards without borders, and green only for the main action, links and good news. Red is only for errors.
- One primary button per screen. Everything else is `secondary`, `ghost` or a link.
- Anything that can be tapped is at least 44px tall.
- Forms use a single column with labels that are always visible. Optional fields stay behind a link.
- On desktop, use the extra width for something useful, such as a live preview, instead of stretching the form.
- Reuse before creating: `PageTitle`, `SearchField`, `SearchSelect`, `PartRequestCard`, `QuoteCard`, `Button` and the form pieces in `src/components/form.tsx`.
- UI text is short, direct and uses "tú".
- Ask people to sign in only when they publish or open something private, and never lose what they wrote.

## Commands

Use pnpm for everything, never npm, npx or yarn. The version is pinned in `package.json`.

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Generate route types and run TypeScript |
| `pnpm build` | Production build. Needs the variables from `.env.example` |
| `pnpm db:generate` | Create a migration from schema changes |
| `pnpm db:migrate` | Apply pending migrations to `DATABASE_URL` |

## Structure

- `src/app/`: routes
- `src/components/`: shared components; `ui/` holds shadcn/ui
- `src/db/`: Drizzle client and schema
- `src/lib/`: auth, session, validation and environment helpers
- `drizzle/`: generated migrations; never edit one that has already been applied

## Git workflow

- Every new change gets its own branch, never straight on `main`. Fixes to work in progress stay on its branch.
- Always branch from the latest code: `git switch main && git pull --ff-only`.
- Branch names: `<type>/<short-description>`, lowercase with hyphens. Example: `feat/quote-form`.
- Commit messages follow [Conventional Commits](https://www.conventionalcommits.org): `<type>(<optional scope>): <description>`. Example: `feat(quotes): add price field`.
- Types for branches and commits: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Commit along the way, without asking, whenever there is a substantial and coherent step forward. Do not save everything for one final commit.
- When the work is done, push the branch without asking.

## Definition of done

Before the final push:

- `pnpm lint`, `pnpm typecheck` and `pnpm build` pass. Changes that only touch docs can skip this.
- UI changes have been checked in the browser at mobile size.
- The Status section below is up to date if the work changed it.
- Anything that could not be verified is reported, not assumed to work.

## Pull requests

- After the final push, ask before creating the pull request.
- Title: summarizes the work in Conventional Commits format, like a commit message. Example: `feat(quotes): let sellers quote part requests`.
- Description: what was done and why, highlighting only what matters to a reviewer. Mention migrations, new environment variables or manual steps when there are any. No filler, no file-by-file lists.

## Ask first

- Creating or merging a pull request
- Force pushing or rewriting pushed history
- Deleting data, or running migrations against production
- Adding dependencies or services

## Technical notes

- Neon has two branches: `develop` for local work and `production` for the live site. `neon checkout develop` points `.env.local` at `develop`; confirm `NEON_BRANCH` there before running migrations.
- pnpm blocks dependency install scripts. If a new dependency needs one, review it and add it to `allowBuilds` in `pnpm-workspace.yaml`.
- TypeScript stays on 6.0.x: `typescript-eslint` and `eslint-config-next` do not support 7 yet.
- Cache Components is enabled: always read the session, cookies or `searchParams` inside `<Suspense>`.
- Read the session through `src/lib/session.ts`. Its `connection()` call keeps session tokens out of the server logs.
- `src/db/schema/auth.ts` is generated by Better Auth. After changing `src/lib/auth.ts`, run `pnpm dlx auth@latest generate --config src/lib/auth.ts --output src/db/schema/auth.ts`, then `pnpm db:generate`.
- Makes, models, departments and municipalities are fixed lists filled by migration `0003_reference_data`. Show them with `SearchSelect`, and add or fix entries with a new custom migration: `pnpm db:generate --custom --name=<name>`.
- `part_request.model` is text on purpose: the `model` table only offers suggestions, so a missing model never blocks a buyer.
- To protect a page, call `requireUser("/its-path")`: after signing in, people come back through `?volver=`. `safeReturnPath` only allows paths inside the site. For sellers, call `requireSeller("/its-path")`, which also sends people without a profile to create one.
- When the session has expired, a server action called from a protected page also redirects that page to sign in. Save the form with `saveDraft` before calling the action, so nothing is lost.
- A seller's WhatsApp number only leaves the database through `getQuotesForBuyer`, for the buyer who owns the part request, and `getOwnSellerProfile`, for its owner. Keep it out of every other query.
- What sellers see of a part request comes from `src/lib/part-requests.ts` and never says who the buyer is. `getPartRequestToQuote` is also the permission check for quoting.
- `AutoRefresh` polls with `router.refresh()` every 15 seconds while the tab is visible. Render it only where something can still change.
- Reading the current date in a Server Component needs `await io()` (from `next/cache`) or `connection()` first, inside `<Suspense>`.
- The `neon-http` driver does not support interactive transactions; use `db.batch()` for atomic writes.

## Status

Keep this section current: it is the only place where progress is tracked. Work on one goal at a time and choose the next one when it is done.

**Done:** step 1. The foundation is live at https://one-cars-trash.vercel.app with Google sign-in, and both Neon branches are migrated.

**Current goal:** a buyer posts a part request, a seller quotes it, and the buyer contacts them on WhatsApp. Done when that works from start to finish on the live site. The whole flow is built on `feat/seller-quotes` and was tested locally with simulated sessions. Missing: merging it and trying it on the live site with two real Google accounts, including that a form written before signing in is still there afterwards.

**Next:** finish the current goal on the live site, then choose between step 3 (admin panel) and step 4 (search and listings).

**Ideas for later:** add one line per idea and delete the ones that stop making sense.

- Let sellers withdraw a quote. For now they can only edit it while the request is open.
- Suggest common part names while typing, to avoid different spellings of the same part.
