# Cloudflare Pages deployment

Target: `https://verse.creova.one`

This repository is deployed through Cloudflare Pages with a Pages Function and D1.

Verified 2026-10-28:

- `https://verse.creova.one/` returned HTTP 200 through Cloudflare.
- Pages project: `verse` (`verse-ah1.pages.dev`).
- D1 database: `verse-interest`, bound as `INTEREST_DB`.
- Migration `0001_interest_signups.sql` applied successfully.
- Migration `0002_expand_field_studio_choices.sql` must be applied before deploying the redesigned Field Studio.
- An exact synthetic form record was written, queried, deleted by ID, and confirmed absent.

## Deployment configuration

1. The Cloudflare Pages project is `verse`; direct deployments use `npm run build` and output `dist`.
2. The D1 database is `verse-interest` and is bound as `INTEREST_DB` in `wrangler.jsonc`.
3. Run `wrangler d1 migrations apply verse-interest --remote` before testing the form. Wrangler applies any unapplied files from `migrations/` in order.
4. The custom domain `verse.creova.one` uses a Cloudflare-managed CNAME to `verse-ah1.pages.dev`.
5. For future releases, run the tests and build, deploy `dist`, then verify the custom domain and API—not only the generated `pages.dev` URL.

## CREOVA connection

The live CREOVA site already links its VERSE brand navigation to `https://verse.creova.one/`. The subdomain is active on its own Pages project under the `creova.one` zone; it does not replace or redirect `www.creova.one`.

## Data boundary

The interest endpoint stores email, self-selected intent, the three Field Studio choices, and consent timestamps. It deliberately does not store payment data or request IP addresses. Before sending campaigns, configure an unsubscribe mechanism and confirm the mailing workflow meets the applicable consent requirements.
