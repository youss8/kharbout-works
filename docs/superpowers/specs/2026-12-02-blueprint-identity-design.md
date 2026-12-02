# Blueprint identity: Interlock K logo and Prussian blue palette

Design spec, 2 December 2026. Status: approved by Youssef on 2 December 2026 and implemented on branch feat/blueprint-identity.

## 1. Intent

Kharbout Works has three brand identities in use at once: the "YK" text tile and yellow highlighter on the site, a cobalt-and-lime K in the browser tab (`public/favicon.svg`), and a forest-green branching K linked from the README. None is a real logo.

This change gives the site one logo and one palette:

- **Logo:** the Interlock K. A text cursor is the stem of the K, and a code bracket folded like a ribbon is threaded through it.
- **Palette:** Blueprint. Prussian blue carries text, buttons and the logo tile. Signal orange marks the single point of attention.

Youssef's brief, in his words: unique, professional, "screams engineer not AI generated", and no gradients.

## 2. Goals, non-goals and anti-goals

**Goals**

1. One mark everywhere a logo appears today: header, footer, favicon, share image and README. The CV page and PDFs have no logo today and don't gain one (*my call*: adding one is a layout change and risks the one-page rule). They pick up the new palette only.
2. One palette in `DESIGN.md`, `kw.css` and the production stylesheets, in light and dark.
3. Every state indicator (active nav item, current step, progress bar, focus halo) reaches 3:1 against its background. Today the yellow reaches 1.2:1 on light paper.
4. Status colours stay distinguishable from the brand accent.

**Non-goals**

- No change to layout, page templates, typography, spacing, motion patterns, copy or URLs.
- No animated logo in this change. A blinking cursor can be proposed later.
- No trademark registration. Section 9 covers the uniqueness check.

**Anti-goals** (the change has failed if any of these ship)

- A gradient, glow or drop shadow anywhere in the logo or the palette.
- Signal orange used for body text, buttons or large fills.
- Any of the three old marks still visible to a visitor.
- A colour written as raw hex inside a component.

## 3. Approaches considered

Eleven rounds of mockups were reviewed. The main directions:

| Direction | Outcome |
| --- | --- |
| Keep the yellow "Marked Up" look and add a KW monogram | Rejected by Youssef: too plain, unclear at small sizes. |
| Keystone mark in petrol | Rejected: wrong idea, wrong colour. |
| Prism K (three translucent bars) and Works tick (a W ending in a tick) | Not chosen. |
| **Cursor K**: text cursor plus code bracket | **Chosen** for the idea. |
| Cursor K finishes: lit cursor, folded bracket, selection | **Folded bracket chosen.** |
| Making it distinctive: interlock, I-beam, underscore | **Interlock chosen**: the weave separates it from a standard K and from a media player's "skip to start" button. |
| Finish: gradients and glow, or flat colour | **Flat chosen.** Youssef dislikes gradients. |
| Palette: Blueprint, graphite and red oxide, workshop green and brass | **Blueprint chosen** after scoring 13 accents (section 5). |

Reference boards: [logo in three palettes](../../design/brand/blueprint-logo-palettes.png), [palette analysis](../../design/brand/blueprint-palette-analysis.png), [where the interlock came from](../../design/brand/interlock-origin.png). The origin board shows an earlier gradient finish. The flat drawing in section 4 is the one to build.

## 4. The logo

### 4.1 Geometry

The mark is drawn on a 120 × 120 grid. All pieces sit between a top line at y = 24 and a base line at y = 96, and the bracket folds at y = 60.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <clipPath id="kw-cursor"><rect x="38" y="24" width="14" height="72"/></clipPath>
  </defs>
  <!-- Tile. Leave this rect out for the mark without a tile. -->
  <rect width="120" height="120" rx="22" fill="TILE"/>
  <!-- 1. Lower fold, behind the cursor -->
  <polygon points="45.45,60 62.55,60 87.75,96 70.65,96" fill="FOLD"/>
  <!-- 2. Cursor -->
  <rect x="38" y="24" width="14" height="72" fill="CURSOR"/>
  <!-- 3. The strip where the upper fold shades the cursor -->
  <polygon clip-path="url(#kw-cursor)" points="70.65,28 87.75,28 62.55,64 45.45,64" fill="CURSOR-SHADE"/>
  <!-- 4. Upper fold, in front of the cursor -->
  <polygon points="70.65,24 87.75,24 62.55,60 45.45,60" fill="BRACKET"/>
</svg>
```

The paint order above is the weave: lower fold, cursor, shade strip, upper fold. Don't reorder it.

### 4.2 Colour versions

| Version | Tile | Bracket (upper) | Fold (lower) | Cursor | Cursor shade | Use |
| --- | --- | --- | --- | --- | --- | --- |
| Primary | `#12304F` | `#F4F1EA` | `#8FA6BF` | `#E8590C` | `#B5440A` | Light pages, favicon, share image |
| Reversed | `#F4F1EA` | `#12304F` | `#5F7C9C` | `#E8590C` | `#B5440A` | Dark pages |
| No tile, on light | none | `#12304F` | `#5F7C9C` | `#E8590C` | `#B5440A` | Print, large display use |
| No tile, on dark | none | `#F4F1EA` | `#8FA6BF` | `#E8590C` | `#B5440A` | Dark print or display use |
| One colour | none | one colour at 100% | same colour at 50% | same colour at 100% | omit | Single-ink printing, watermarks |

The cursor is `#E8590C` in every colour version, in both themes. It doesn't switch to the brighter dark-mode signal.

### 4.3 Rules

- **Header and footer use the tiled icon** (primary in light, reversed in dark), drawn inline with tokens (section 6.3). *My call:* the tile keeps the mark solid at 36px, and the no-tile mark is too faint below 32px.
- **Minimum sizes:** tiled icon 16px, no-tile mark 32px.
- **Clear space:** one cursor width (14 units, about 12% of the mark's width) on every side.
- **Wordmark:** "Kharbout Works" in Bricolage Grotesque 700, `wdth` 88, in `ink`, to the right of the icon. This is unchanged from today's header. *My call:* the code-style `kharbout.works` wordmark from the mockups is not part of this change.
- **Never:** rotate, outline, recolour outside the table above, add effects, or redraw the pieces.
- **The logo is the one place fixed hex values are allowed**, and only inside the standalone SVG and PNG asset files. Inline markup uses tokens.

## 5. The palette

### 5.1 Why Blueprint

Thirteen accent candidates were scored on contrast against the light and dark page, and on colour difference (CIE76 ΔE) from the four status colours, in normal vision and under simulated deuteranopia and protanopia. Signal orange is the only uncommon colour that reaches 3:1 on both pages and stays over ΔE 25 from every status colour in normal vision. Electric blue scored higher but was ruled out as the most common tech palette.

Both colours come from engineering practice: Prussian blue is the colour of the original blueprint process, and signal orange is a standard safety marking colour.

### 5.2 Tokens

Contrast figures were computed with the WCAG formula. "P" is against `paper` and "S" is against `surface`.

| Token | Light | Contrast | Dark | Contrast | Role |
| --- | --- | --- | --- | --- | --- |
| `paper` | `#F4F1EA` | | `#0F1A26` | | Page background |
| `surface` | `#FFFFFF` | | `#16273A` | | Cards, panels, inputs |
| `sunken` | `#EAE6DC` | | `#0A121B` | | Code blocks, wells, table headers |
| `ink` | `#12304F` | P 11.9, S 13.5 | `#EEF1F4` | P 15.5, S 13.4 | Headlines and body text |
| `ink-2` | `#364C66` | P 7.8, S 8.8 | `#A8B3C2` | P 8.3, S 7.1 | Secondary text |
| `ink-3` | `#52667C` | P 5.2, S 5.9, sunken 4.8 | `#8794A6` | P 5.7, S 4.9 | Captions, placeholders |
| `line` | `#DDD8CC` | | `#24364A` | | Dividers, card borders |
| `line-strong` | `#B9B3A4` | | `#3A4F66` | | Hovered borders, rails |
| `control` | `#74828F` | P 3.5, S 3.9 | `#6F8196` | P 4.4, S 3.8 | Input, chip and secondary button borders |
| `action` | `#12304F` | | `#F4F1EA` | | Primary button fill |
| `on-action` | `#FFFFFF` | 13.5 on action | `#12304F` | 11.9 on action | Primary button text |
| **`signal`** (new) | `#E8590C` | P 3.2, S 3.6 | `#FF7A2E` | P 6.8, S 5.8 | State lines: active nav, current step, progress bar, focus halo, selected-chip underline |
| **`signal-strong`** (new) | `#B5440A` | P 4.9, S 5.5, sunken 4.4 | `#FF9457` | P 8.1, S 7.0 | Signal lines on `sunken`, and the rare case of signal-coloured text on `paper` or `surface`. Never text on light `sunken` (4.4:1). |
| **`signal-on-action`** (new) | `#E8590C` | 3.8 on `action` | `#B5440A` | 4.9 on `action` | Signal line or edge drawn on an action-filled selected item (selected chip, pressed toggle, current picker item). Plain dark `signal` reaches only 2.3:1 on the dark `action` fill. |
| **`steel`** (new) | `#5F7C9C` | P 3.8 | `#8FA6BF` | P 7.0 | Logo fold, quiet secondary graphics |
| `marker` | `#FFD9BF` | ink on it 10.2 | `#6B3210` | ink on it 8.9 | Highlight fill behind the key phrase, `::selection`, reader marks, thesis fill |
| `marker-tint` | `#FFEDE0` | ink on it 11.8 | `#33200F` | ink on it 13.7 | Selected rows, tinted accents |
| `marker-ink` | `#12304F` | | `#EEF1F4` | | Text on `marker` |
| `pass` / `pass-bg` | `#0B7A55` / `#E1F2EA` | 4.6 on bg | `#3DD69A` / `#0E2E26` | 7.9 on bg | Approved, tested |
| `wait` / `wait-bg` | `#7A5E00` / `#F6EDCB` | 5.2 on bg | `#E6B93D` / `#33290C` | 7.8 on bg | Pending, planned, held |
| `fail` / `fail-bg` | `#B3123A` / `#FBE3E9` | 5.6 on bg | `#FF7B8E` / `#3A1420` | 6.5 on bg | Rejected, conflict, error |
| `info` / `info-bg` | `#364C66` / `#E6EBF1` | 7.4 on bg | `#A8B3C2` / `#1D2D40` | 6.6 on bg | Neutral notices |
| `data-1` to `data-4` | `#2F5D8C` `#0B7A55` `#9A7400` `#7E3A96` | P 6.1, 4.7, 3.8, 6.4 | `#8FB4E6` `#3DD69A` `#E6B93D` `#D39BF0` | P 8.2, 9.4, 9.5, 8.1 | Charts |

Shadows keep their structure. Replace the `18 22 31` base colour in the light shadows with `18 48 79`.

### 5.3 The one behaviour change: `marker` splits in two

Today `--kw-marker` does two jobs. In Blueprint they separate:

- **A fill behind text stays `marker`.** That covers `.kw-mark`, `.kw-mark--reader`, `::selection`, the thesis fill (M14) and the highlighter-wipe page transition (M1). The value changes from yellow to the signal tint. The highlighter signature, reviewer mode and the one-mark-per-page rule all stay.
- **A line or dot that shows state becomes `signal`.** That covers the active nav underline, the tab underline, the selected-chip underline, the current step in `.kw-track`, the reading-progress bar (M11), the focus halo, the choice-card edge, the `.kw-outcome` rule and the `aria-current` underline in `.kw-door--grid` and `.kw-switch`.

Rules for `signal`:

- Lines, dots and the logo cursor only. Never body text, button fills or backgrounds.
- On `sunken` in light mode, use `signal-strong`. Plain `signal` reaches only 2.9:1 there.
- About 3% of any view. If a screen shows more than three signal elements, something is wrong.
- **Focus ring:** the 3px `ink` outline carries the contrast, as it does today. The halo behind it stays translucent and decorative: `color-mix(in srgb, var(--kw-signal) 70%, transparent)`, at the 8px that `kw.css` uses. Correct the "6px" in DESIGN.md section 10 to match.
- **Reviewer cursor:** the highlighter-nib cursor is a data URI with fixed colours (`src/styles/kw/motion.css` and `kw.css`). Change its fill to `#FFD9BF` and its stroke to `#12304F`. It can't switch with the theme, and that's accepted.

### 5.4 Known weaknesses, accepted

- **Signal orange is 3.2:1 on paper.** That passes for graphics and fails for text, which is why text never uses it.
- **Under red-green colour blindness the signal and `wait` look alike** (ΔE 11 under protanopia). This is acceptable because DESIGN.md already requires a text label on every status, and `signal` never carries status meaning.
- **`pass` and `fail` look alike under deuteranopia.** This is true today as well, and the same label rule covers it.

## 6. What changes in the repo

### 6.1 Design system documents

- `DESIGN.md`: bump to version 3.0 and name it "Kharbout Works — Blueprint". Replace the front-matter colours with section 5.2. Rewrite section 2 so the highlighter mark uses `marker` and state uses `signal`. Rewrite the section 3 token table. Add a short "Logo" section holding section 4 of this spec. Go through every mention of marker in sections 2, 3, 7, 8 and 10 and reword each one as fill (`marker`) or state (`signal`) under section 5.3 of this spec. A search for "marker underline" finds only one of them. Add "gradients in brand colour" to the rejected patterns in section 9.
- `docs/design/redesign/kw.css` (canonical) and `docs/design/redesign/system.html`: new token values, the three new tokens, the `marker` to `signal` split and the new brand mark.
- Reconcile the dark-mode rule while touching this: DESIGN.md says `prefers-color-scheme` is ignored, but `kw.css` has a `prefers-color-scheme: dark` block. *My call:* DESIGN.md wins, so remove the block from `kw.css`, unless production `theme.css` relies on it. If it does, stop and ask.

### 6.2 Stylesheets

- `src/styles/theme.css`: new values for the light and dark blocks, the new tokens, and the legacy aliases (`--bg-canvas`, `--ink-primary`, `--accent-primary` and the rest) given the matching Blueprint values so older components follow. Keep them as literal six-digit hex, because `tests/contrast.test.mjs` parses hex from the `:root` block. Map legacy `--status-warn` to the new `wait` value.
- Every file that uses `--kw-marker` needs each use classified as fill or state under section 5.3. From `git grep`, these are:

  | File | Uses |
  | --- | --- |
  | `docs/design/redesign/kw.css` | 34 |
  | `src/styles/kw/components.css` | 26 |
  | `src/styles/kw/motion.css` | 13 |
  | `src/styles/theme.css` | 8 |
  | `src/styles/kw/pages/catalogue.css` | 6 |
  | `src/styles/kw/shell.css` | 5 |
  | `src/styles/ask-palette.css` | 5 |
  | `src/components/tools/request-debugger.css` | 3 |
  | `src/components/ui/WorkbenchPicker.astro` | 3 |
  | `src/styles/operations-scenarios.css` | 3 |
  | `src/components/tools/workflow-tester.css` | 2 |
  | `src/styles/print-cv.css` | 2 |
  | `src/styles/prompt-builder.css` | 2 |
  | `src/styles/kw/pages/case-study.css` | 1 |
  | `src/components/tools/kpi-report-check.css` | 1 |
  | `src/components/ui/SectionRail.astro` | 1 |
  | `docs/design/redesign/system.html` | 1 |
  | `docs/design/redesign/case-study.html` | 1 |
  | `tests/kw-styles.test.mjs` | 1 |

- Search for values that bypass tokens, such as `rgb(18 22 31` in shadows or leftover hex, and fix them.

### 6.3 The brand mark in markup

`.kw-brand__mark` is a text tile showing "YK" today. Replace it with the inline SVG from section 4.1 in all four places, with identical markup:

- `resources/views/components/kw/header.blade.php`
- `resources/views/components/kw/footer.blade.php`
- `src/components/kw/Header.astro`
- `src/components/kw/Footer.astro`

Inline fills use tokens so the icon switches with the theme: tile `--kw-action`, bracket `--kw-paper` in light and `--kw-on-action` in dark (add a `--kw-logo-bracket` token holding those two values), fold `--kw-logo-fold` (`#8FA6BF` in light, `#5F7C9C` in dark, the reverse of `--kw-steel`), cursor and shade fixed. Add two tokens that don't change between themes for the cursor: `--kw-logo-cursor: #E8590C` and `--kw-logo-cursor-shade: #B5440A`. The SVG stays `aria-hidden="true"`, since the link already has an accessible name. Remove the `::after` yellow underline and the text styles from `.kw-brand__mark`.

The builder decides whether the SVG lives in a shared partial or component per stack. The rendered markup must match across Blade and Astro.

### 6.4 Asset files

| File | Change |
| --- | --- |
| `public/favicon.svg` | Replace with the primary tiled icon. |
| PNG fallbacks | Add a 32px PNG icon and a 180px `apple-touch-icon`, and link them in `resources/views/layouts/workbench.blade.php`, `src/components/layout/BaseLayout.astro` and `src/pages/vault/preview/[slug].astro`. *My call.* |
| `public/portfolio-share.png` | Regenerate at 1200 × 630 in Blueprint: dark page `#0F1A26`, the home headline, the reversed icon and wordmark. Find how the current file was produced first. If there's no generator, add a small Playwright script beside `docs/design/redesign/capture-screens.mjs`. |
| `docs/design/kharbout-works-logo-concept.png` | Replace with a Blueprint logo sheet, and update the README line that links it. |
| `docs/design/cobalt-concept.webp` and other retired concept files | Leave in place. They're history, and no visitor sees them. |
| `public/screens/*.webp` and JPEG copies | Recapture with `capture-screens.mjs` after the palette lands, since the screens show the old colours. |
| `public/cv-dach.pdf`, `public/cv-international.pdf` | Run `npm run build:resources` and `npm run export:cv`, then confirm each PDF is still one page. |
| System diagram SVGs | Check whether the Mermaid-rendered light and dark assets carry old palette colours. If they do, re-render with `scripts/render-system-diagrams.mjs`. |

### 6.5 Tests

- `tests/contrast.test.mjs`: it reads `theme.css` and checks the legacy alias names. Keep it passing with the new values, and add assertions for `signal` at 3:1 or more on `paper` and `surface` in both themes, and `signal-strong` at 3:1 or more on `sunken`.
- `tests/kw-styles.test.mjs`: must still pass, with no raw hex in the stylesheets. The two `--kw-logo-*` tokens are defined in `theme.css`, which is where hex is allowed.
- `tests/workbench/guarded-file-cases.mjs` and `scripts/audit-public.py` mention the favicon or marker. Update their expectations where needed.
- Playwright specs that assert colours, the "YK" text or the brand markup (start with `tests/workbench/homepage.spec.mjs`).

## 7. Constraints

- AGENTS.md: read DESIGN.md in full before any visible change, use only `--kw-*` tokens, and finish with the DESIGN.md section 11 checklist.
- New tokens go into DESIGN.md and `kw.css` in the same change as their first use.
- Blade and Astro must render the same markup and classes.
- WCAG 2.2 AA: body text 7:1, UI text 4.5:1, non-text UI 3:1.
- Commit and branch names follow CONTRIBUTING.md, with Youssef's Git identity and no automated attribution trailers.
- Do this work on its own branch, cut from `feat/marked-up-redesign` (or from `main` if that branch has merged by then). The only uncommitted files today are this spec and the boards in `docs/design/brand/`.

## 8. Done means

1. A visitor sees one logo: in the tab, the header, the footer and a shared link preview.
2. `git grep -i "ffe14d\|244aca\|d7f879\|0f5c4a"` (and the URL-encoded form `%23FFE14D`) returns nothing in `src/`, `resources/`, `public/` or `docs/design/redesign/`.
3. The contrast and style tests pass, along with the existing unit and Playwright suites.
4. The site is checked in a browser at 320, 640, 1024 and 1440px, in light and dark: header, home hero, one case study, the Vault catalogue, one T5 workspace and the CV.
5. Both CV PDFs are one page each.
6. DESIGN.md, `kw.css` and `theme.css` hold the same values.

## 9. Open items for Youssef

These don't block the build.

- **Uniqueness.** Four web searches found no matching logo, but a text search can't compare shapes. Once the final SVG exists, run a reverse image search with it. A trademark search (EUIPO, DPMA) is only needed if the mark is ever registered.
- **German strings.** No copy changes are planned, so no new German review is needed. If the builder has to change any visible wording, DESIGN.md section 9 applies.

## 10. Left to the builder

- The order of work and how to split it into commits.
- Whether the logo SVG is a shared partial per stack.
- How to generate the PNG fallbacks and the share image.
- Exact `marker` or `signal` classification for each of the roughly 115 uses, following section 5.3.
- Whether to remove the unused `monogram: 'YK'` in `src/data/profile.ts`.
