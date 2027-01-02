# Plan: seller profile, quotes and WhatsApp

Temporary working notes for the `feat/seller-quotes` branch. Delete this file in the last commit of the branch and move anything still useful to `CLAUDE.md`.

## Goal

A seller sets up a profile, sees the open part requests for the makes they handle and quotes them. The buyer compares the quotes and opens WhatsApp with the one they prefer. This completes the current goal in `CLAUDE.md`.

## How to work

1. Show the design of these screens first, at phone and desktop size, in the style already approved (see Design in `CLAUDE.md`). Wait for approval before writing code.
2. Build in the order below, with a commit per step.
3. Meet the definition of done, push, and ask before creating the pull request.

## What already exists

- **Tables:** `seller_profile`, `seller_make` and `quote`, in `src/db/schema/marketplace.ts`. Both Neon branches have them, so this work should not need a migration.
- **Validation:** `sellerProfileSchema` and `quoteSchema`, in `src/lib/validations.ts`. They already turn phone numbers into `+503…` and dollars into cents.
- **Patterns to copy:** `src/lib/part-requests.ts` (queries), `src/lib/part-request-actions.ts` (actions) and `src/components/part-requests/` (form and card).
- **Shared pieces:** `SearchSelect`, `SearchField`, `PageTitle`, `PartRequestCard`, `Button`, the helpers in `src/lib/format.ts` and the lists in `src/lib/reference-data.ts`.

## Screens

Routes and details are a proposal. Adjust them while designing.

| Route | Who | What it does |
| --- | --- | --- |
| `/vender` | seller | Open part requests for their makes, newest first, showing which ones they already quoted. Without a profile, it leads to the profile form |
| `/vender/perfil` | signed in | Create or edit the profile: business name, WhatsApp, municipality and makes |
| `/vender/pedidos/[id]` | seller | The part request and the quote form: price, condition and an optional note |
| `/pedidos/[id]` (exists) | buyer | Add the quotes, each with price, condition, note, seller, municipality and a WhatsApp button |

The header also needs a way into `/vender` that still fits on a phone.

## Build order

1. Seller profile, with a `requireSeller()` helper that sends people without a profile to create one.
2. List of part requests for the seller.
3. Quote form.
4. Quotes and the WhatsApp button on the buyer's page.
5. Polling for new quotes every 15 to 20 seconds, only while the request is open and the tab is visible.

## Rules to enforce on the server

- Only someone with a seller profile can quote, and only open part requests for makes they handle.
- Nobody can quote their own part request.
- There is one quote per seller and part request (the table has a unique constraint). Sending it again edits the first one.
- The seller's WhatsApp number only reaches the buyer who owns the quoted part request. Keep it out of every other query and page.
- Sellers see the part, the car, the municipality and the note, but never who the buyer is.
- Replace the makes of a profile atomically with `db.batch()`, because `neon-http` has no interactive transactions.

## Details to keep in mind

- A seller should be able to quote in about 20 seconds on a phone: numeric keyboard for the price, condition as large buttons and the note behind a link.
- `SearchSelect` picks a single value. The makes of a profile need several, so extend it instead of creating another selector.
- The WhatsApp link is `https://wa.me/<number without +>?text=<message>`, with a Spanish message that names the part, the car and the price.
- Photos are not part of this branch. They come later with Cloudflare R2.

## Decisions to confirm with the design

| Question | Suggestion |
| --- | --- |
| Labels for `like_new`, `good` and `fair` | "Como nueva", "Buena", "Con detalles" |
| Order of the quotes for the buyer | Lowest price first |
| Can a seller withdraw a quote? | Not yet, only edit it while the request is open |
| Does a closed request still show its quotes to the buyer? | Yes, including the WhatsApp button |

## Checks before finishing

- Full flow at phone and desktop size with two accounts: request, quote, edit the quote, open the WhatsApp link.
- Attempts that must fail: quoting your own request, a closed one, a make you do not handle, or without a profile.
- The number does not appear in the page sent to a seller, another buyer or a signed-out visitor.
- Still unverified from the previous branch: the part request draft surviving a real Google sign-in. It was only tested with a simulated session.
