# VERSE preview

A standalone editorial preview for VERSE, CREOVA’s incubating lifestyle imprint. It includes the House / Guest Edition architecture, an interactive Field Studio, and an explicit interest form designed for Cloudflare Pages + D1.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by the server. Pass a Conductor-assigned port with:

```bash
npm run dev -- --port "$CONDUCTOR_PORT"
```

## Verify

```bash
npm test
npm run build
```

The check covers public status language, the absence of commerce actions, semantic structure, keyboard focus, reduced motion, the brand evidence boundary, consent, and interest-endpoint validation.

## Page metadata

`scripts/site-metadata.mjs` is the single source of truth for page titles, descriptions, canonical URLs, Open Graph, Twitter Cards, and JSON-LD. Source HTML files keep a `<!-- SITE_META -->` marker; the development server and production build replace it with page-specific metadata.

The share preview uses `assets/verse-social-card.png` at 1200 × 630. Its editable source is `assets/verse-social-card.svg`. Keep the public schema truthful to the current brand stage: VERSE is represented as a `Brand`, with `Organization`, `WebSite`, and `WebPage` context, not as released software or a purchasable product.

## Deploy shape

See `docs/deployment/cloudflare-pages.md`. The verified public address is `https://verse.creova.one` on Cloudflare Pages, with the interest endpoint bound to D1.

## Sources of truth

- `RTK.md` — repository and claim rules
- `DESIGN.md` — visual system
- `docs/brand/architecture.md` — positioning, hierarchy, voice, and evidence boundary

The supplied tech pack is confidential input. It is not copied into the public site.
