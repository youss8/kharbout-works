# One-frame layout implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every page's content sits between the same two edges, full desktop width, with 1px borders and no colour blends.

**Architecture:** The frame is two tokens in `src/styles/theme.css` plus one derived token, `--kw-edge`, that full-bleed scenes use as inline padding. Set pieces that had their own edge are pointed at it. A node test measures nothing visual; a browser script measures left edges at 1920px.

**Tech Stack:** CSS custom properties, Astro, Laravel Blade, node:test.

**Spec:** `docs/superpowers/specs/2026-12-10-one-frame-layout-design.md`

## Global Constraints

- Only `--kw-*` tokens; no raw hex; logical properties only.
- Breakpoints 640, 1024, 1280 only.
- No sideways scroll at 320px.
- Prose max 68ch.
- `docs/design/redesign/kw.css` and DESIGN.md change with `theme.css`.

## Review Focus

- Viewport wider than 1920px: content stays capped and centred, full-bleed floors still reach the screen edge.
- 1024px to 1279px: the new 41px to 51px gutter must not squeeze two-column splits.
- 320px: gutter grows from 16px to 20px; nothing overflows.
- Sticky filter bars and asides still clear the header.
- Print CV unchanged.

---

### Task 1: Frame tokens

**Files:** Modify `src/styles/theme.css:92-93`, `docs/design/redesign/kw.css:65-66,175`, `src/styles/kw/components.css:140-142`, `src/styles/kw/reel.css:19`, `src/styles/kw/film.css:21`. Test: `tests/frame.test.mjs` (create).

- [ ] Write `tests/frame.test.mjs`: theme.css and kw.css both hold `--kw-gutter: clamp(1.25rem, 4vw, 4.5rem)` and `--kw-max: 1776px`; theme.css defines `--kw-edge`; reel.css sets `--kw-reel-pad: var(--kw-edge)`; no stylesheet under `src/styles` contains `1440px +` or `linear-gradient(to right, var(--kw-ink), var(--kw-signal))`.
- [ ] Run `node --test tests/frame.test.mjs`: fails.
- [ ] Make the edits; `.kw-wrap--wide` drops its own max-width.
- [ ] Run: passes.

### Task 2: Set pieces and CV on the frame

**Files:** Modify `src/styles/kw/scenes.css` (`.ap-strip`, `.tb-wall`), `src/styles/kw/reel.css` (CV screen rules), `src/components/ui/SystemSandboxes.astro:265`.

- [ ] Approach strip: `padding-inline: var(--kw-edge)`; holes at `calc(var(--kw-edge) - 2rem)`.
- [ ] Toolbox wall: `max-width: none`, `padding-inline: var(--kw-edge)`.
- [ ] CV from 1280px: `.cv-sheet` loses its 68ch cap; sections with a visible `h2` become `minmax(12rem, 3fr) minmax(0, 9fr)` with prose children capped at 68ch.
- [ ] Browser check at 1920px: every page's content left edge is 72px.

### Task 3: Borders and the blend

**Files:** Modify the `border*: 2px|3px|4px solid` rules in `src/styles/**` that are box borders or rules (not focus, tabs, state lines), and `src/styles/kw/pages/workspace.css:384`.

- [ ] Each becomes `1px`; the blend becomes `var(--kw-signal)`.
- [ ] `node --test tests/*.test.mjs` passes.

### Task 4: Documentation and verification

**Files:** Modify `DESIGN.md` (front matter `grid`, section 5, version), `CHANGELOG.md`.

- [ ] Update the grid numbers and describe `--kw-edge`.
- [ ] Check 320, 640, 1024, 1440, 1920 in light and dark on Work, Proof, Approach, Toolbox, CV, Vault, a case study, a tool page.
