---
# gstack: design-md-format=spec
name: VERSE
description: CREOVA-rooted editorial restraint, technical linework, and participatory making for a lifestyle imprint still taking shape.
colors:
  primary: "#2D1011"
  on-primary: "#FFFFFF"
  surface: "#F1ECE4"
  text: "#2D1011"
  text-muted: "#6E625C"
  accent: "#887759"
  accent-secondary: "#CDBFAE"
  rule: "#CDBFAE"
  success: "#4F684A"
  warning: "#A27732"
  error: "#9D3E31"
typography:
  display:
    fontFamily: "Quasimoda, Avenir Next, Century Gothic, General Sans"
    fontWeight: 400
    fontSize: "clamp(3.7rem, 10vw, 9.5rem)"
    letterSpacing: "-0.055em"
  body:
    fontFamily: "Quasimoda, Avenir Next, General Sans"
    fontSize: "1rem"
    lineHeight: 1.55
  label:
    fontFamily: "Quasimoda, Avenir Next, General Sans"
    fontSize: "0.6875rem"
    letterSpacing: "0.12em"
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo"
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

**Creative North Star:** A public field studio: visitors can compose a conceptual direction through form, weather, and ritual, then raise a hand before any product is offered.

**Product context:** VERSE is CREOVA’s incubating lifestyle imprint. The first body of work spans garments and daily objects, but the public surface is a preview rather than a store or seasonal campaign.

**Mode per surface:** The preview persuades through restraint, explains House and Guest Editions, and offers a transparent interest path with no transaction.

**Key characteristics:**

- Editorial scale with industrial annotations.
- CREOVA oxblood, warm neutral, and antique-gold emphasis.
- Technical linework used as evidence of making, never as production disclosure.
- Clear status language: in development, release unannounced, no commerce.

## Colors

The strategy is restrained. CREOVA Oxblood and warm paper carry most of the page. Antique Gold marks actions; Sand separates working areas. This visibly connects VERSE to its parent while leaving room for a quieter editorial rhythm.

The default is light because the page is meant to feel like an editorial proof viewed in daylight. Dark mode is not a simple inversion and is intentionally deferred until it has a specific use scene.

## Typography

VERSE uses CREOVA’s verified web stacks: Quasimoda first, then Avenir Next / Century Gothic / General Sans for display and body copy. Quasimoda remains a licensed font and is not redistributed here. Instrument Serif is loaded for short italic accents, matching the parent brand’s verified fallback.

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
- The authored interaction is “Field Studio”: three plain-language choices produce a temporary, public-safe study direction. Choices are only submitted if the visitor explicitly joins the interest list.

## Do's and Don'ts

- Do use specific, defensible statements about the work being in development.
- Do let type, linework, and whitespace carry the composition.
- Do preserve internal/public evidence boundaries.
- Don’t add shop, preorder, price, stock, or countdown UI.
- Don’t publish production measurements, factory details, or full tech-pack pages.
- Don’t use decorative gradients, generic icon grids, or campaign urgency.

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
| 2026-10-28 | Align the public system with CREOVA | Oxblood, sand, gold, and CREOVA’s verified font stacks make the endorsement tangible. |
| 2026-10-28 | Add an explicit interest path | Opt-in signals help test audience hypotheses without simulating commerce or reservations. |
| 2026-10-28 | Define House and Guest Editions | The model supports in-house authorship and credited creator collaborations without implying a confirmed release. |
