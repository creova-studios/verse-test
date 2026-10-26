---
# gstack: design-md-format=spec
name: VERSE
description: Quiet editorial tension, technical linework, and grounded color for a lifestyle imprint still taking shape.
colors:
  primary: "#15130F"
  on-primary: "#F3EEE4"
  surface: "#F3EEE4"
  text: "#15130F"
  text-muted: "#6F6A60"
  accent: "#A6502E"
  accent-secondary: "#7D876D"
  rule: "#BEB6A8"
  success: "#4F684A"
  warning: "#A27732"
  error: "#9D3E31"
typography:
  display:
    fontFamily: "Bodoni Moda"
    fontWeight: 500
    fontSize: "clamp(3.7rem, 10vw, 9.5rem)"
    letterSpacing: "-0.055em"
  body:
    fontFamily: "Familjen Grotesk"
    fontSize: "1rem"
    lineHeight: 1.55
  label:
    fontFamily: "IBM Plex Mono"
    fontSize: "0.6875rem"
    letterSpacing: "0.12em"
  mono:
    fontFamily: "IBM Plex Mono"
    fontFeature: "tnum"
rounded:
  sm: 0px
  md: 0px
  lg: 0px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  2xl: 72px
components:
  text-link:
    textColor: "{colors.text}"
  status-chip:
    borderColor: "{colors.rule}"
    rounded: "{rounded.full}"
  editorial-panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.sm}"
---

# VERSE

## Overview

**Creative North Star:** A private making notebook opened just enough for the public to see the care, without pretending the collection is ready.

**Product context:** VERSE is CREOVA’s incubating lifestyle imprint. The first body of work spans garments and daily objects, but the public surface is a preview rather than a store or seasonal campaign.

**Mode per surface:** The preview persuades through restraint, lets visitors read a short point of view, and offers no transactional path.

**Key characteristics:**

- Editorial scale with industrial annotations.
- Warm paper ground, near-black ink, rare earth-clay emphasis.
- Technical linework used as evidence of making, never as production disclosure.
- Clear status language: in development, release unannounced, no commerce.

## Colors

The strategy is restrained. Obsidian and warm paper carry most of the page. Earth Clay marks the one emotional beat; Sage appears only in secondary study panels. These colors are derived from the supplied internal palette, but this public system narrows it to avoid looking like a swatch catalogue.

The default is light because the page is meant to feel like an editorial proof viewed in daylight. Dark mode is not a simple inversion and is intentionally deferred until it has a specific use scene.

## Typography

Bodoni Moda gives VERSE a cultured, high-contrast display voice without borrowing CREOVA’s exact production-document typography. Familjen Grotesk keeps body copy direct and contemporary. IBM Plex Mono carries status, folios, and specimen labels.

All three families are available through Google Fonts. Display type is reserved for short statements and names; body copy never uses the display face.

## Layout

Use a twelve-column desktop grid, a six-column tablet grid, and a single mobile flow. The first viewport behaves like a poster: one statement, one garment study, one honest status line. Subsequent sections alternate dense rules with generous pauses.

Content maxes out at 1600px. Outer gutters scale from 20px on mobile to 48px on desktop. Intentional grid breaks are limited to the hero wordmark and specimen art.

## Elevation & Depth

No shadows or glowing edges. Depth comes from overlap, cropping, paper/ink contrast, and the change between Obsidian and Warm Paper fields.

## Shapes

Most geometry is square and ruled. The only pill is a compact status chip; buttons are text links with visible underlines and directional marks.

## Components

- Navigation stays legible and compact, with a visible mobile disclosure control.
- Status bands state development truth in plain language.
- Study figures use authored SVG linework and numbered captions.
- Focus-visible states use a two-pixel Earth Clay outline with offset.
- Interactive targets are at least 44px on touch layouts.

## Do's and Don'ts

- Do use specific, defensible statements about the work being in development.
- Do let type, linework, and whitespace carry the composition.
- Do preserve internal/public evidence boundaries.
- Don’t add shop, preorder, price, stock, or countdown UI.
- Don’t publish production measurements, factory details, or full tech-pack pages.
- Don’t use gradients, rounded card grids, icon tiles, or generic campaign claims.

## Motion

- **Approach:** intentional.
- **Easing:** enter cubic-bezier(0.2, 0.8, 0.2, 1); exit ease-in; move ease-in-out.
- **Duration:** micro 100ms; short 220ms; medium 480ms; long 800ms.
- **The one authored moment:** The hero study resolves from a clipped drafting view into its full silhouette as the page loads.
- Motion is removed under `prefers-reduced-motion`.

## Decisions Log

| Date | Decision | Rationale |
|------|----------|-----------|
| 2026-10-19 | Establish VERSE as an endorsed CREOVA imprint | Gives the new brand room to develop while keeping provenance clear. |
| 2026-10-19 | Ship a preview, not a catalogue | The tech pack supports design intent, but commerce and release timing are unconfirmed. |
| 2026-10-19 | Use three public visual cues from the tech pack | Warm paper, earth-clay emphasis, and technical linework communicate continuity without exposing factory data. |
