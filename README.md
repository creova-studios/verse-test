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

## Deploy shape

See `docs/deployment/cloudflare-pages.md`. The verified public address is `https://verse.creova.one` on Cloudflare Pages, with the interest endpoint bound to D1.

## Sources of truth

- `RTK.md` — repository and claim rules
- `DESIGN.md` — visual system
- `docs/brand/architecture.md` — positioning, hierarchy, voice, and evidence boundary

The supplied tech pack is confidential input. It is not copied into the public site.
