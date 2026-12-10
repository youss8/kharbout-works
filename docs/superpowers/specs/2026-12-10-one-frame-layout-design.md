# One frame for every page: design

**Date:** 10 December 2026. **Approved by Youssef in conversation ("Yes, build it").**

## Intent

Youssef wants the site to read as one professional, cinematic piece on every screen: full desktop width, one consistent grid, nothing floating in empty space, no gradients, no thick or doubled borders. The deeper pages must look like the same site as the home film.

## What is wrong today (measured at 1920px)

Content starts at seven different left edges: 72px (home film, Work triptych, closing card), 333px (every `.kw-wrap`, a 1240px column), 128px (Approach strip), 161px and 233px (Toolbox wall), 637px (CV document).

## Goals

- One frame: every page's content runs between the same two edges at every width.
- The frame is the home film's: gutter `clamp(1.25rem, 4vw, 4.5rem)`, content capped at 1776px (a 1920px page).
- Prose keeps 68ch; it sits on the grid with something beside it.
- Borders are 1px. No colour blends.

## Non-goals

- No new page templates, no copy changes, no change to the home film's scenes.
- No change to print styles.

## Anti-goals

- Text lines wider than 68ch. Sideways scroll at 320px. A page that looks stretched on an ultra-wide monitor.

## Approaches

1. **Widen the shared frame to the film's (picked).** Change `--kw-gutter` and `--kw-max`; point `--kw-reel-pad` at the same edge; bring the three set pieces and the CV onto it. Small, central, reaches both stacks and every depth.
2. Keep 1240px and pull the film in. Rejected: Youssef asked for desktop-wide.
3. Per-page wide variants. Rejected: that is how the seven edges happened.

## Design

- `--kw-gutter: clamp(1.25rem, 4vw, 4.5rem)`, `--kw-max: 1776px`.
- New token `--kw-edge: max(var(--kw-gutter), calc((100% - var(--kw-max)) / 2))`: the inline padding a full-bleed scene uses so its content meets the frame. `--kw-reel-pad` becomes `var(--kw-edge)`; the film's `--c-pad` too.
- `.kw-wrap--wide` equals the frame. `.kw-wrap--narrow` stays for dialogs only.
- Approach strip: frames sit on the frame edge; sprocket holes stand in the gutter.
- Toolbox wall: capped at the frame, not 1440px.
- CV from 1280px: the document fills the frame; each section's heading stands in a label column and its content beside it, prose capped at 68ch.
- Borders over 1px become 1px (focus ring, tab underline, state lines and the track rings stay: they are state marks, not borders). The Workflow tester's ink-to-signal blend becomes solid `signal`.
- DESIGN.md front matter and section 5, and `docs/design/redesign/kw.css`, updated in the same change.

## Left to the builder

Any section that looks sparse at 1920px after the change gets its existing grid widened (more columns), not a local max-width.
