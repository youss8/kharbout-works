# Blueprint Identity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the three clashing brand marks and the yellow palette with one logo (the flat Interlock K) and one palette (Blueprint: Prussian blue and signal orange) across the Laravel and Astro sites.

**Architecture:** Colours live in tokens, so the palette lands by changing token values in three synchronised places (`src/styles/theme.css`, `docs/design/redesign/kw.css`, `DESIGN.md`). The single behaviour change is splitting today's `--kw-marker` into `marker` (fills behind text) and a new `signal` (lines and dots that show state). The logo is one inline SVG repeated identically in four header and footer files, plus standalone asset files.

**Tech Stack:** CSS custom properties, Laravel Blade, Astro, Node test runner (`node --test`), Playwright.

**Spec:** [docs/superpowers/specs/2026-12-02-blueprint-identity-design.md](../specs/2026-12-02-blueprint-identity-design.md). Read it before any task. Token values come from its section 5.2 and the logo drawing from its section 4.1. This plan doesn't repeat them.

## Global Constraints

- Read `DESIGN.md` in full before changing any visible file (AGENTS.md).
- Use only `--kw-*` tokens in components. Raw hex is allowed only in `src/styles/theme.css`, the token block of `docs/design/redesign/kw.css`, the `DESIGN.md` front matter, and standalone SVG or PNG asset files.
- No gradient, glow or drop shadow in the logo or the palette.
- `signal` is for lines, dots and the logo cursor. Never body text, button fills or backgrounds.
- On light `sunken`, use `signal-strong` in place of `signal`.
- Blade and Astro render identical markup and classes.
- WCAG 2.2 AA: body text 7:1, UI text 4.5:1, non-text UI 3:1.
- No change to layout, templates, typography, spacing, motion patterns, copy or URLs.
- Branch: `feat/blueprint-identity`, cut from `feat/marked-up-redesign` (or `main` if that branch has merged).
- Commits: Conventional Commits, imperative subject, Youssef's Git identity, no automated attribution trailers.
- Commands: `npm test` (unit), `npm run test:tall` and `npm run test:workbench` (Playwright), `npm run build`.

## Review Focus

Each line names a condition the spec implies but doesn't test, and the task that pins it.

1. **A dark browser tab strip.** The Prussian tile nearly disappears on dark browser chrome (1.3:1). The favicon should switch to the reversed tile there. Pinned in Task 4.
2. **A theme set on a nested element.** `data-theme` works on any element (preview devices, side-by-side specimens), so the logo tokens must be defined in both theme blocks, not only on `:root`. Pinned in Task 1.
3. **Right-to-left pages.** The K is a letter and must not mirror when `dir="rtl"` is set for Arabic content. Pinned in Task 3.
4. **Signal on a sunken background.** A tab underline or current-step mark inside a code block or table header would drop to 2.9:1 in light mode. Pinned in Task 2.
5. **Printing the CV.** DESIGN.md says documents print in ink on white. The orange-tint marker must not print as a coloured block, and the two CV PDFs must stay one page. Pinned in Task 5.

---

### Task 1: Blueprint tokens in all three sources

**Files:**
- Modify: `src/styles/theme.css` (light block lines 27–124, dark block lines 126–175)
- Modify: `docs/design/redesign/kw.css` (token blocks, lines 9–90)
- Modify: `DESIGN.md` (front matter `colors:`, section 3 token table)
- Modify: `tests/contrast.test.mjs`
- Create: `tests/token-sync.test.mjs`

**Interfaces:**
- Produces: every existing `--kw-*` colour token with its spec section 5.2 value, plus seven new tokens available in both themes:
  - `--kw-signal`, `--kw-signal-strong`, `--kw-steel` (values in spec 5.2)
  - `--kw-logo-bracket`: light `#F4F1EA`, dark `#12304F`
  - `--kw-logo-fold`: light `#8FA6BF`, dark `#5F7C9C`
  - `--kw-logo-cursor`: `#E8590C` in both themes
  - `--kw-logo-cursor-shade`: `#B5440A` in both themes

- [ ] **Step 1: Add the failing contrast assertions** to `tests/contrast.test.mjs`, inside the existing per-theme loop:

```js
controls.push(
    ['kw-signal', 'kw-paper'],
    ['kw-signal', 'kw-surface'],
    ['kw-signal-strong', 'kw-sunken'],
    ['kw-logo-cursor', 'kw-action'],
    ['kw-logo-bracket', 'kw-action'],
    ['kw-logo-fold', 'kw-action'],
    ['kw-steel', 'kw-paper'],
);
textPairs.push(['kw-signal-strong', 'kw-paper'], ['kw-signal-strong', 'kw-surface']);
```

Rename the test label `'Marked Up body text at 7:1'` to `'body text at 7:1'`.

- [ ] **Step 2: Write `tests/token-sync.test.mjs`** with two tests:
  - `theme.css and kw.css hold the same colour tokens`: parse every `--kw-<name>: #rrggbb` from the light and dark blocks of both files and assert the maps are deep-equal (compare hex case-insensitively).
  - `DESIGN.md front matter matches theme.css`: for each `name: "#RRGGBB"` under `colors.light` and `colors.dark`, assert it equals `--kw-<name>` in `theme.css`.

- [ ] **Step 3: Run `npm test`.** Expected: the new contrast pairs fail with `undefined` colours, and the sync test fails on missing tokens.

- [ ] **Step 4: Set the token values in `src/styles/theme.css`.** Use spec 5.2 for both blocks and add the seven new tokens to both blocks (Review Focus 2). In the two light shadows replace `18 22 31` with `18 48 79`. For each legacy alias (lines 107–123 and 158–174), find the `--kw-*` token that has the same hex today and give the alias that token's new value, kept as literal six-digit hex. Set `--status-warn` and `--status-warn-tint` to the new `wait` and `wait-bg`. If an alias has no matching token, stop and report it.

- [ ] **Step 5: Set the same values in `docs/design/redesign/kw.css`** and delete its `@media (prefers-color-scheme: dark)` block (lines 60–75). Confirm first that `theme.css` has no such block.

- [ ] **Step 6: Update `DESIGN.md`**: front matter `version: 3.0`, `name: "Kharbout Works — Blueprint"`, `supersedes: "Marked Up yellow palette (v2, retired 2026-12-02)"`, the `colors:` maps, and the section 3 table with rows for `signal`, `signal-strong` and `steel` carrying the rules from spec 5.3.

- [ ] **Step 7: Run `npm test`.** Expected: all pass, including `tests/kw-styles.test.mjs`.

- [ ] **Step 8: Commit.**

```bash
git add src/styles/theme.css docs/design/redesign/kw.css DESIGN.md tests/contrast.test.mjs tests/token-sync.test.mjs
git commit -m "feat: adopt the Blueprint palette tokens in light and dark"
```

---

### Task 2: Split marker into fill and signal

**Files:**
- Modify: the 16 stylesheets and components listed in spec 6.2, plus `docs/design/redesign/system.html` and `docs/design/redesign/case-study.html`
- Modify: `src/styles/kw/motion.css:535` and `docs/design/redesign/kw.css:675` (reviewer cursor data URI)
- Modify: `DESIGN.md` sections 2, 7, 8 and 10
- Modify: `tests/kw-styles.test.mjs`

**Interfaces:**
- Consumes: `--kw-signal`, `--kw-signal-strong`, `--kw-marker`, `--kw-marker-tint` from Task 1.
- Produces: no new names. After this task `--kw-marker` appears only as a background behind text.

- [ ] **Step 1: Add failing tests** to `tests/kw-styles.test.mjs`:
  - `the old yellow is gone`: no file under `src/`, `resources/` or `docs/design/redesign/` contains `ffe14d` in any case, including the `%23FFE14D` form.
  - `state indicators use signal`: in the combined kw stylesheets, the rule blocks for `.kw-nav a[aria-current="page"]::after`, `.kw-tabs [aria-selected="true"]` (use the selector the file has), `.kw-chip[aria-pressed="true"]`, `.kw-track li[data-state="current"]`, `.kw-outcome` and the reading-progress bar contain `var(--kw-signal)` and not `var(--kw-marker)`.
  - `text highlights keep marker`: the blocks for `.kw-mark`, `.kw-mark--reader`, `::selection` and `.kw-thesis__key` contain `var(--kw-marker)`.
  - `signal is not used on sunken` (Review Focus 4): no rule block that sets `background: var(--kw-sunken)` also uses `var(--kw-signal)`, and any state indicator nested in `.kw-code` or `.kw-table thead` uses `var(--kw-signal-strong)`.
  - Change the existing assertion at line 91 from `var\(--kw-marker\)` to `var\(--kw-signal\)` (the choice-card edge is state).

- [ ] **Step 2: Run `npm test`.** Expected: the new tests fail.

- [ ] **Step 3: Classify every `--kw-marker` use.** Run `git grep -n "kw-marker" -- src resources docs/design/redesign`. For each hit apply spec 5.3: a background behind text, `::selection`, the thesis fill and the M1 page-wipe stay `marker`; an underline, bar, dot, ring, edge or rule that shows state becomes `signal`. The focus halo becomes `color-mix(in srgb, var(--kw-signal) 70%, transparent)` at 8px. Make the same edit in `kw.css` as in the production file it mirrors.

- [ ] **Step 4: Recolour the reviewer cursor data URI** in both files: fill `%23FFD9BF`, stroke `%2312304F`.

- [ ] **Step 5: Reword `DESIGN.md`** sections 2, 7, 8 and 10 so each mention of marker says fill (`marker`) or state (`signal`). Change "6px marker halo" in section 10 to "8px translucent signal halo". Add "gradients in brand colour" to the rejected patterns in section 9.

- [ ] **Step 6: Run `npm test`, then `npm run build`.** Expected: both pass.

- [ ] **Step 7: Commit.**

```bash
git add -A src resources docs/design/redesign DESIGN.md tests/kw-styles.test.mjs
git commit -m "feat: show state in signal orange and keep the marker for text highlights"
```

---

### Task 3: The Interlock K in the header and footer

**Files:**
- Modify: `resources/views/components/kw/header.blade.php:16`
- Modify: `resources/views/components/kw/footer.blade.php:13`
- Modify: `src/components/kw/Header.astro:33-35`
- Modify: `src/components/kw/Footer.astro:16-18`
- Modify: `src/styles/kw/shell.css:45-67` and the matching rules in `docs/design/redesign/kw.css:222-223`
- Modify: `docs/design/redesign/kw.js` if it renders the header (check for `kw-brand__mark`)
- Modify: `DESIGN.md` (new "Logo" section after section 2)
- Create: `tests/brand-mark.test.mjs`
- Modify: `tests/workbench/homepage.spec.mjs`

**Interfaces:**
- Consumes: `--kw-action`, `--kw-logo-bracket`, `--kw-logo-fold`, `--kw-logo-cursor`, `--kw-logo-cursor-shade` from Task 1.
- Produces: this exact markup inside every `.kw-brand` link, replacing the `YK` span:

```html
<svg class="kw-brand__mark" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <rect class="kw-brand__tile" width="120" height="120" rx="22" />
    <polygon class="kw-brand__fold" points="45.45,60 62.55,60 87.75,96 70.65,96" />
    <rect class="kw-brand__cursor" x="38" y="24" width="14" height="72" />
    <polygon class="kw-brand__shade" points="48.25,60 52,60 52,64 45.45,64" />
    <polygon class="kw-brand__bracket" points="70.65,24 87.75,24 62.55,60 45.45,60" />
</svg>
```

The shade polygon above is the visible part of the spec's clip-path version (the strip of cursor just below the upper fold), worked out by hand so the markup needs no `id` (the SVG appears twice per page). The upper fold is painted after it and covers everything above y = 60. Before using it, render both versions at 240px and confirm they look the same; if they differ, keep the spec's shape and give each instance a unique clip-path id.

- [ ] **Step 1: Write `tests/brand-mark.test.mjs`:**
  - `the four brand marks are identical`: extract the `<svg class="kw-brand__mark"…</svg>` block from each of the four files, collapse whitespace, and assert all four are equal and contain the five `points` and rect values above.
  - `no file still shows the YK tile`: none of the four files contains `>YK<` or `YK\n`.
  - `the mark is styled with tokens`: in `src/styles/kw/shell.css`, `.kw-brand__tile` uses `var(--kw-action)`, `.kw-brand__bracket` uses `var(--kw-logo-bracket)`, `.kw-brand__fold` uses `var(--kw-logo-fold)`, `.kw-brand__cursor` uses `var(--kw-logo-cursor)`, `.kw-brand__shade` uses `var(--kw-logo-cursor-shade)`, and there is no `.kw-brand__mark::after` rule.

- [ ] **Step 2: Add a Playwright check** to `tests/workbench/homepage.spec.mjs`: `the header shows the Interlock K in both directions`. Assert `header .kw-brand__mark` is an `svg` that is visible and 36px wide. Then set `document.documentElement.dir = 'rtl'` and assert the computed `transform` of the svg is `none` and the cursor rect's bounding box is still left of the bracket's (Review Focus 3).

- [ ] **Step 3: Run `npm test`.** Expected: the three unit tests fail.

- [ ] **Step 4: Replace the span with the SVG** in the four files. Keep the surrounding link, its `aria-label` and `data-de-label` unchanged.

- [ ] **Step 5: Restyle in `shell.css` and `kw.css`:** `.kw-brand__mark` becomes `inline-size: 36px; block-size: 36px; flex: none; display: block;`. Remove its background, text styles, `overflow`, and the whole `::after` rule. Add the five fill rules from Step 1. `tests/kw-styles.test.mjs:41` expects the `.kw-brand__mark` selector to keep existing.

- [ ] **Step 6: Add the "Logo" section to `DESIGN.md`** with spec section 4 (geometry, colour versions, rules), and update the Header and Footer rows in section 7.

- [ ] **Step 7: Run `npm test`, `npm run build` and `npm run test:workbench`.** Expected: all pass. Fix any other Playwright spec that asserted the text `YK`.

- [ ] **Step 8: Commit.**

```bash
git add resources/views/components/kw src/components/kw src/styles/kw/shell.css docs/design/redesign DESIGN.md tests
git commit -m "feat: replace the YK tile with the Interlock K logo"
```

---

### Task 4: Favicon, share image and README logo

**Files:**
- Modify: `public/favicon.svg`
- Create: `public/favicon-32.png`, `public/apple-touch-icon.png`
- Create: `scripts/render-brand-assets.mjs`
- Create: `docs/design/brand/logo-sheet.html`, and overwrite `docs/design/kharbout-works-logo-concept.png`
- Modify: `public/portfolio-share.png`
- Modify: `resources/views/layouts/workbench.blade.php:24`, `src/components/layout/BaseLayout.astro:78`, `src/pages/vault/preview/[slug].astro:52`
- Modify: `astro.config.mjs:19` (the list that includes `portfolio-share.png`; add the two new PNG files if that list controls which public files ship)
- Modify: `README.md` (the "Logo concept and palette" link text)
- Create: `tests/brand-assets.test.mjs`

**Interfaces:**
- Consumes: the logo drawing from spec 4.1 and the colour versions from spec 4.2.
- Produces: `node scripts/render-brand-assets.mjs` writes `public/favicon-32.png` (32×32), `public/apple-touch-icon.png` (180×180), `public/portfolio-share.png` (1200×630) and `docs/design/kharbout-works-logo-concept.png`.

- [ ] **Step 1: Write `tests/brand-assets.test.mjs`:**
  - `the favicon is the Interlock K`: `public/favicon.svg` contains `#12304F`, `#E8590C` and the bracket points `70.65,24 87.75,24 62.55,60 45.45,60`, and none of `244aca`, `d7f879`, `17379d`.
  - `the favicon switches on dark browser chrome` (Review Focus 1): the file contains `@media (prefers-color-scheme: dark)` and, inside it, the reversed tile colour `#F4F1EA`.
  - `every layout links all three icons`: each of the three layout files links `/favicon.svg`, `/favicon-32.png` and `/apple-touch-icon.png`.
  - `the PNG assets exist at the right size`: read the IHDR width and height from each PNG header and assert 32×32, 180×180 and 1200×630.

- [ ] **Step 2: Run `npm test`.** Expected: the four tests fail.

- [ ] **Step 3: Write `public/favicon.svg`**: the primary tiled icon from spec 4.1 with fixed hex, using classes on the tile, bracket and fold, and a `<style>` block whose dark media query sets them to the reversed values (tile `#F4F1EA`, bracket `#12304F`, fold `#5F7C9C`).

- [ ] **Step 4: Write `scripts/render-brand-assets.mjs`** using Playwright Chromium, following the launch pattern in `docs/design/redesign/capture-screens.mjs` (including `PLAYWRIGHT_CHROMIUM_EXECUTABLE`). It renders: the favicon SVG to the two PNG sizes with the light scheme; a 1200×630 share card on `#0F1A26` with the home page headline in Bricolage Grotesque, the reversed icon and the wordmark; and `docs/design/brand/logo-sheet.html` to the README PNG. Fonts load from the installed `@fontsource` packages, not the network.

- [ ] **Step 5: Write `docs/design/brand/logo-sheet.html`**: one page showing the five colour versions, the sizes 160 to 16, clear space and the palette swatches. It links `../redesign/kw.css` and uses tokens, except inside the logo SVGs.

- [ ] **Step 6: Run the script, add the icon links** to the three layouts, and change the README link text to "Logo and palette".

- [ ] **Step 7: Run `npm test`, `npm run build` and `python scripts/audit-public.py`** (skip the audit if Python isn't available, and say so). Expected: pass.

- [ ] **Step 8: Commit.**

```bash
git add public scripts/render-brand-assets.mjs docs/design/brand docs/design/kharbout-works-logo-concept.png resources/views/layouts src/components/layout src/pages/vault/preview astro.config.mjs README.md tests/brand-assets.test.mjs
git commit -m "feat: ship the Interlock K favicon, share image and logo sheet"
```

---

### Task 5: Regenerate captures and the CV, then verify the whole site

**Files:**
- Modify: `public/screens/*` (regenerated)
- Modify: `public/cv-dach.pdf`, `public/cv-international.pdf` (regenerated)
- Modify: `src/styles/print-cv.css` only if Step 2 finds a problem
- Modify: system diagram SVG assets only if Step 4 finds old colours
- Modify: `docs/design/redesign/system.html` (style guide swatches and brand specimen)

**Interfaces:**
- Consumes: everything from Tasks 1 to 4.

- [ ] **Step 1: Add a print test** to `tests/kw-styles.test.mjs` (Review Focus 5): `print keeps highlights from printing as blocks`. In `src/styles/print-cv.css` and the `@media print` rules of the kw stylesheets, any rule that touches `.kw-mark` sets its background to `none` or `transparent`, and no print rule uses `var(--kw-signal)` as a background. Run `npm test`; fix the stylesheet if it fails.

- [ ] **Step 2: Rebuild and export the CV.** Run `npm run build:resources` then `npm run export:cv`. Open both PDFs and confirm each is exactly one page and prints in dark ink on white. If a PDF grew to two pages, stop and report: the palette shouldn't change layout.

- [ ] **Step 3: Recapture the product screens.** Run `node docs/design/redesign/capture-screens.mjs` with the dev servers it needs, and confirm each of the six `public/screens/` images shows Blueprint colours.

- [ ] **Step 4: Check the system diagrams.** Run `git grep -il "ffe14d\|12161f\|f6f7f9" -- "*.svg"`. If any diagram asset matches, update the Mermaid theme values and run `node scripts/render-system-diagrams.mjs`.

- [ ] **Step 5: Update `docs/design/redesign/system.html`** so its swatches, the brand specimen and any text naming yellow match Blueprint.

- [ ] **Step 6: Run the spec's "Done means" checks** (spec section 8):

```bash
git grep -il "ffe14d\|244aca\|d7f879\|0f5c4a" -- src resources public docs/design/redesign
npm test
npm run build
npm run test:tall
npm run test:workbench
```

Expected: the grep prints nothing and every command passes.

- [ ] **Step 7: Browser check.** With the site running, check the header, home hero, one case study, the Vault catalogue, one T5 workspace and the CV at 320, 640, 1024 and 1440px in light and dark. Confirm: one logo in the tab, header and footer; orange only on lines, dots and the cursor; the marked phrase is a soft orange tint with readable text; every status pill is distinct from the orange. Take one screenshot per theme of the home page as proof.

- [ ] **Step 8: Run the DESIGN.md section 11 checklist** and fix anything it finds.

- [ ] **Step 9: Commit.**

```bash
git add -A public docs/design/redesign src/styles tests
git commit -m "chore: regenerate screens and CV exports in the Blueprint palette"
```

---

## After the last task

- Run a reverse image search with `public/favicon.svg` rendered at 512px, and tell Youssef what it finds (spec section 9).
- Open a pull request that links the spec, describes the visible change, and lists the keyboard and right-to-left checks (CONTRIBUTING.md).
