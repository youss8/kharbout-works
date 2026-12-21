---
version: 3.13
name: "Kharbout Works — Blueprint"
description: "Design system for Youssef Kharbout's portfolio and toolbox. Every page, component and agent edit follows this file."
supersedes: "Marked Up yellow palette (v2, retired 2026-12-02)"
reference-concept: "docs/design/redesign/index.html"
colors:
  light:
    paper: "#F4F1EA"
    surface: "#FFFFFF"
    sunken: "#EAE6DC"
    ink: "#12304F"
    ink-2: "#364C66"
    ink-3: "#52667C"
    line: "#DDD8CC"
    line-strong: "#B9B3A4"
    control: "#74828F"
    signal: "#E8590C"
    signal-strong: "#B5440A"
    signal-on-action: "#E8590C"
    steel: "#5F7C9C"
    logo-bracket: "#F4F1EA"
    logo-fold: "#8FA6BF"
    logo-cursor: "#E8590C"
    logo-cursor-shade: "#B5440A"
    marker: "#FFD9BF"
    marker-tint: "#FFEDE0"
    marker-ink: "#12304F"
    action: "#12304F"
    on-action: "#FFFFFF"
    pass: "#0B7A55"
    pass-bg: "#E1F2EA"
    wait: "#7A5E00"
    wait-bg: "#F6EDCB"
    fail: "#B3123A"
    fail-bg: "#FBE3E9"
    info: "#364C66"
    info-bg: "#E6EBF1"
    data-1: "#2F5D8C"
    data-2: "#0B7A55"
    data-3: "#9A7400"
    data-4: "#7E3A96"
  dark:
    paper: "#0F1A26"
    surface: "#16273A"
    sunken: "#0A121B"
    ink: "#EEF1F4"
    ink-2: "#A8B3C2"
    ink-3: "#8794A6"
    line: "#24364A"
    line-strong: "#3A4F66"
    control: "#6F8196"
    signal: "#FF7A2E"
    signal-strong: "#FF9457"
    signal-on-action: "#B5440A"
    steel: "#8FA6BF"
    logo-bracket: "#12304F"
    logo-fold: "#5F7C9C"
    logo-cursor: "#E8590C"
    logo-cursor-shade: "#B5440A"
    marker: "#6B3210"
    marker-tint: "#33200F"
    marker-ink: "#EEF1F4"
    action: "#F4F1EA"
    on-action: "#12304F"
    pass: "#3DD69A"
    pass-bg: "#0E2E26"
    wait: "#E6B93D"
    wait-bg: "#33290C"
    fail: "#FF7B8E"
    fail-bg: "#3A1420"
    info: "#A8B3C2"
    info-bg: "#1D2D40"
    data-1: "#8FB4E6"
    data-2: "#3DD69A"
    data-3: "#E6B93D"
    data-4: "#D39BF0"
typography:
  display: { family: "Bricolage Grotesque", weights: [600, 700], axes: "opsz 12–96, wdth 75–100" }
  body: { family: "Atkinson Hyperlegible Next", weights: [400, 600, 700] }
  mono: { family: "Geist Mono", weights: [400, 500] }
  arabic: { family: "IBM Plex Sans Arabic", weights: [400, 600] }
  scale:
    xs: "0.75rem"
    sm: "0.875rem"
    md: "1.0625rem"
    lg: "1.25rem"
    xl: "clamp(1.5rem, 1.2rem + 1vw, 1.875rem)"
    2xl: "clamp(2rem, 1.5rem + 2vw, 2.75rem)"
    3xl: "clamp(2.5rem, 1.6rem + 3.6vw, 4.25rem)"
    4xl: "clamp(2.75rem, 1.4rem + 5.4vw, 5.75rem)"
spacing: { base: 4px, scale: [4, 8, 12, 16, 24, 32, 48, 64, 96, 128] }
radius: { sm: 6px, md: 10px, lg: 16px, pill: 999px }
grid: { max: 1776px, columns: { phone: 4, tablet: 8, desktop: 12 }, gap: 24px, gutter: "clamp(1.25rem, 4vw, 4.5rem)" }
breakpoints: { sm: 640px, md: 1024px, lg: 1280px }
motion: { fast: 120ms, base: 200ms, slow: 320ms, enter: 900ms, mark: 700ms, page: 650ms, stagger: 70ms, line-step: 120ms, pop: 720ms, swap: 300ms, swap-out: 200ms, dissolve: 280ms, fold: 420ms, ease: "cubic-bezier(0.2, 0.8, 0.2, 1)", ease-out: "cubic-bezier(0.16, 1, 0.3, 1)" }
---

# Kharbout Works design system: “Blueprint”

This is the single source of truth for how the website looks and behaves. It applies to the Laravel and Livewire pages (`resources/views`), the Astro pages (`src/pages`), every React and Alpine demo, and every generated HTML document in `docs/`.

**Rule zero for agents:** before you change any visible file, read this whole document. Use only the tokens defined here. If you need something this file doesn't cover, add it here first in the same change and explain why. Never invent a one-off colour, font, size, radius or shadow inside a component.

The reference implementation is the concept in [`docs/design/redesign/`](docs/design/redesign/index.html). Its [`kw.css`](docs/design/redesign/kw.css) is the canonical stylesheet, and production styles must match it. The [living style guide](docs/design/redesign/system.html) shows every component and state.

---

## 1. Who the site is for and what it must do

| Reader | Arrives wanting | We give them |
| --- | --- | --- |
| **Recruiter or hiring manager** (primary) | To know in 90 seconds who Youssef is, whether he fits a Laravel role and how to get his CV | The home page (name, speciality, selected engineering work, how he works), the case studies and the CV |
| **Engineer reviewing him** (secondary) | Proof he can write production Laravel code | Runnable demos, source, tests and downloads in each case study and in the Toolbox |
| **Developer reusing material** (tertiary) | A kit, tool, template or prompt to copy | The Toolbox catalogues |

Every page answers three questions above the fold: **what this is**, **why it matters to the reader**, and **what to do next** (one primary action).

### Information architecture

The top navigation has exactly four destinations, plus the theme switch and contact. There is no site search in the header and no language switch: the site is in English.

```
[K] Kharbout Works      Work   Approach   Toolbox   CV        [☀ ☾]  [Contact]
```

Each destination is a short page of its own. The home page shows one screen of each and links to it; it never grows into the only place a subject is explained.

| Label | URL | Contains |
| --- | --- | --- |
| Work | `/work/` | What he built in ten projects, layer by layer, with his code, and the three case studies with their live demos |
| Approach | `/approach/` | The playbook: how Youssef works on a team, and what the team gains |
| Toolbox | `/workbench/` | Everything reusable, in six groups (below) |
| CV | `/cv/` | The CV document with English and German PDFs |
| Contact | `/cv/#contact` | Email, LinkedIn and GitHub |

**Toolbox groups** (always in this order, with these names):

1. **Reusable code**: Vault kits (`/vault/`), approval workflow recipe, kit installer
2. **Developer tools**: request trace, workflow regression, CSV test packs, SQL results, stack parity
3. **Planning templates**: five templates, workflow tester, KPI report check
4. **AI workflows**: Prompt Builder, prompt blueprints, recorded prompt runs, Claude Code skills
5. **Decision scenarios**: sponsor report, timesheet close
6. **Side projects**: the four Lab prototypes

**Keep existing URLs.** The redesign changes labels and layouts, not paths. A path may move only with a redirect in Laravel routes (`routes/web.php`). The Work page and its case studies moved from `/systems/` to `/work/` on 14 December 2026 at Youssef's request; the old addresses redirect there.

**The Proof page is gone.** `/proof/` and its place in the navigation were removed on 14 December 2026 at Youssef's request, with its test run, its deck of four proofs and its three checks. Don't bring back the page, the nav item or a page built on the same idea. The runnable material it pointed to is still in the Toolbox under Developer tools.

---

## 2. The signature: the highlighter mark

The site's one memorable device is a **highlighter stroke** behind a key phrase, filled with `marker` (the soft signal-orange tint). It's the mark a reviewer makes on a CV. It says “this is the part that matters.”

- **Use it at most once per page**, on the phrase that carries the page's point (for example, “modernizing legacy systems” in the home claim, or the outcome sentence in a case study). The only exception is the home page's scroll-filled thesis (M14), whose key phrases fill with marker as they're read.
- It's drawn with `.kw-mark` (a skewed `linear-gradient` background on inline text). It animates once, left to right, over `motion.mark` when it scrolls into view; in a rising page title (M3) it is drawn after the title's words have landed. With `prefers-reduced-motion`, it appears without animation.
- `marker` is a **fill behind text** only. The allowed fills are: `.kw-mark`, `::selection`, the thesis fill (M14), the highlighter-wipe page transition (M1), the search-match highlight in the command palette (`.ask-match`), the code line under discussion (`.kw-code__line--hit`) and the footer name stripe (`.kw-footer__name em`). Nothing else.
- **Current state** is shown by a line or dot in `signal`, never in `marker`: the active nav item line, the tab and link-switch underline, the selected filter chip's underline, the current step in a status track, the reading-progress bar (M11), the focus halo, the choice-card edge and the outcome rule. On light `sunken` the line uses `signal-strong`, and on an `action`-filled selected item it uses `signal-on-action`. See section 3.
- **Never** use `marker` for any other button, large fill, card background, icon, chart or decorative shape, and never use `signal` for text, button fills or backgrounds. Never put body text on `marker` except inside `.kw-mark`.

### Reviewer mode (retired)

The floating highlighter, notes and CV dock was retired on 9 December 2026. Nothing floats over the page: the CV is reached from the header, the hero and the footer. Don't bring the dock back, and don't use `.kw-pen`, `.kw-dock` or `.kw-notes` in new markup.

### Status track (content-driven companion)

Use `.kw-track` **only for content that really is a sequence**: an approval moving through states, the CV timeline, a scenario's steps, a workflow demo. Never use it for unordered lists or as a “01 / 02 / 03” decoration. Never number items that aren't steps.

---

## 2a. The logo: the Interlock K

The mark is a K made of a vertical cursor in the fixed logo orange (`--kw-logo-cursor`, `#E8590C` in both themes) and a bracket folded at the middle. The bracket's upper arm passes in front of the cursor and its lower arm passes behind it, so the two pieces look woven. It reads as a text cursor and a code bracket, which is the site's subject.

### Geometry

The mark is drawn on a 120 × 120 grid. All pieces sit between a top line at y = 24 and a base line at y = 96, and the bracket folds at y = 60. The paint order is the weave: lower fold, cursor, shade strip, upper fold. Don't reorder it.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <!-- Tile. Leave this rect out for the mark without a tile. -->
  <rect width="120" height="120" rx="22" fill="TILE"/>
  <!-- 1. Lower fold, behind the cursor -->
  <polygon points="45.45,60 62.55,60 87.75,96 70.65,96" fill="FOLD"/>
  <!-- 2. Cursor -->
  <rect x="38" y="24" width="14" height="72" fill="CURSOR"/>
  <!-- 3. The strip where the upper fold shades the cursor -->
  <polygon points="48.25,60 52,60 52,64 45.45,64" fill="CURSOR-SHADE"/>
  <!-- 4. Upper fold, in front of the cursor -->
  <polygon points="70.65,24 87.75,24 62.55,60 45.45,60" fill="BRACKET"/>
</svg>
```

The shade strip is the part of the cursor just below the upper fold, drawn as a plain polygon. A clip-path version renders the same to within two pixels at 240px, but it needs an `id`, and the mark appears twice on a page.

### Colour versions

| Version | Tile | Bracket (upper) | Fold (lower) | Cursor | Cursor shade | Use |
| --- | --- | --- | --- | --- | --- | --- |
| Primary | `#12304F` | `#F4F1EA` | `#8FA6BF` | `#E8590C` | `#B5440A` | Light pages, favicon, share image |
| Reversed | `#F4F1EA` | `#12304F` | `#5F7C9C` | `#E8590C` | `#B5440A` | Dark pages |
| No tile, on light | none | `#12304F` | `#5F7C9C` | `#E8590C` | `#B5440A` | Print, large display use |
| No tile, on dark | none | `#F4F1EA` | `#8FA6BF` | `#E8590C` | `#B5440A` | Dark print or display use |
| One colour | none | one colour at 100% | same colour at 50% | same colour at 100% | omit | Single-ink printing, watermarks |

The cursor is `#E8590C` in every colour version, in both themes. It doesn't switch to the brighter dark-mode signal.

### Rules

- **Header and footer use the tiled icon** (primary in light, reversed in dark), drawn inline with tokens. The tile keeps the mark solid at 36px, and the no-tile mark is too faint below 32px.
- **Inline markup is identical in all four places** (`header.blade.php`, `footer.blade.php`, `Header.astro`, `Footer.astro`) and in `docs/design/redesign/kw.js`. Classes: `.kw-brand__mark` on the `svg`, then `__tile`, `__fold`, `__cursor`, `__shade` and `__bracket`. Fills come from `--kw-action`, `--kw-logo-fold`, `--kw-logo-cursor`, `--kw-logo-cursor-shade` and `--kw-logo-bracket`, so the icon switches with the theme. The SVG stays `aria-hidden="true"`, because the link already has an accessible name. `tests/brand-mark.test.mjs` checks the four copies match. Write each shape with an explicit closing tag (`<rect ...></rect>`, not `<rect ... />`), because Astro serialises it that way and the Tall header-and-footer test compares the rendered Blade and Astro shells.
- **Minimum sizes:** tiled icon 16px, no-tile mark 32px.
- **Clear space:** one cursor width (14 units, about 12% of the mark's width) on every side.
- **Wordmark:** "Kharbout Works" in Bricolage Grotesque 700, `wdth` 88, in `ink`, to the right of the icon.
- **Never:** rotate, outline, recolour outside the table above, add effects, or redraw the pieces.
- **The logo is the one place fixed hex values are allowed**, and only inside the standalone SVG and PNG asset files. Inline markup uses tokens.

---

## 3. Colour

All colours come from the CSS custom properties in `kw.css` (`--kw-*`). Hex values in components are a review failure.

| Token | Role | Rules |
| --- | --- | --- |
| `paper` | Page background | The only page background. |
| `surface` | Cards, panels, inputs, menus | Sits on `paper`. |
| `sunken` | Code blocks, previews, wells, table headers, and the floor of a quiet band (`.kw-section--band`) | Body text on it stays `ink` or `ink-2`. |
| `ink` | Headlines and body text | Body text is always `ink`. |
| `ink-2` | Secondary text: leads, meta and descriptions | Minimum contrast 7:1 on `paper`. |
| `ink-3` | Tertiary: captions, timestamps, placeholders | Minimum 4.5:1 on `surface`. Never for paragraphs. |
| `line` | Dividers, card borders | 1px only. |
| `line-strong` | Hovered card borders, table and track rails | Decorative only, never the sole boundary of a control. |
| `control` | Borders of inputs, chips, secondary buttons and search | 3:1 against `paper` and `surface` (WCAG 1.4.11). |
| `signal` | State lines and dots, and the fill of the closing card (`.kw-next`), the home film's last scene and the portrait's tile on the home title card | Lines and dots only, apart from those three fills. (The logo cursor uses the fixed `--kw-logo-cursor`, not `signal`.) Never body text, button fills or backgrounds. On light `sunken` use `signal-strong`. About 3% of any view: more than three signal elements on a screen is wrong. Light `#E8590C`, dark `#FF7A2E`. |
| `signal-strong` | Signal on `sunken`, and rare signal-coloured text | Light `#B5440A`, dark `#FF9457`. Never text on light `sunken` (4.4:1). |
| `signal-on-action` | Signal line or edge drawn on an action-filled selected item | Selected chips, pressed toggles and the current picker item whose fill is `action`. Light `#E8590C` (3.8:1 on `action`), dark `#B5440A` (4.9:1 on `action`). Plain `signal` reaches only 2.3:1 on the dark `action` fill. |
| `steel` | Logo fold and quiet secondary graphics | Light `#5F7C9C`, dark `#8FA6BF`. Not for text. |
| `marker` | Fill behind the key phrase | Fills behind text only; see section 2 for the full list. |
| `marker-tint` | Soft marker wash for selected rows and tinted accents | Light `#FFEDE0`, dark `#33200F`. Text on it stays `ink`. |
| `action` / `on-action` | Primary button fill and its text | One primary button per view. |
| `pass` / `wait` / `fail` / `info` (+ `-bg`) | Real status only | Approved, tested or synthetic data uses `pass`. Pending, planned or held uses `wait`. Rejected, conflict or error uses `fail`. Neutral notices use `info`. |

**Data visualisation** uses `--kw-data-1` to `--kw-data-4` (ink blue, green, amber and plum, defined in `kw.css`). Charts have direct labels instead of relying on colour alone.

**Dark mode:** the default is light, and `prefers-color-scheme` is ignored. The header's theme switch (`.kw-themeswitch`, named “Dark mode”, with `aria-pressed`) switches themes with the theme sweep (M17). The choice is stored in `localStorage` under `yok-theme` and applied as `[data-theme]` on `<html>`. Every token has a dark value. Never write a colour that only works in one theme.

**Contrast floor:** body text 7:1, UI text and controls 4.5:1, non-text UI (borders, focus, icons) 3:1. Run `tests/contrast.test.mjs` after any token change.

---

## 4. Typography

| Role | Family | Use |
| --- | --- | --- |
| Display | **Bricolage Grotesque** 700, `wdth` 88, `opsz` auto | Page titles (`h1`), section titles (`h2`), card titles at `xl` and above. Never for body text, buttons or labels. |
| Body | **Atkinson Hyperlegible Next** 400 / 600 / 700 | All prose, UI text, buttons, inputs and `h3` to `h6`. |
| Mono | **Geist Mono** 400 / 500 | Code, file paths, IDs (`PT-25`), numbers in data tables, evidence and status labels. Never for sentences. |
| Arabic | **IBM Plex Sans Arabic** 400 / 600 | Any `lang="ar"` content. Set `dir="rtl"` on the element. It also sits in the display and body stacks right after the Latin faces, so Arabic inside a heading or button set in those faces still uses it. |

Self-host with Fontsource in production (`@fontsource-variable/bricolage-grotesque`, `@fontsource/atkinson-hyperlegible-next`, `@fontsource-variable/geist-mono`, `@fontsource/ibm-plex-sans-arabic`), `font-display: swap`. Preload only the display and body regular weights.

### Scale

| Token | Size | Line height | Tracking | Used for |
| --- | --- | --- | --- | --- |
| `4xl` | 44–92px fluid | 0.96 | −0.035em | Home hero headline only |
| `3xl` | 40–68px fluid | 1.0 | −0.03em | Page `h1` on compact and document pages. A title card (section 6) sets its own larger size. |
| `2xl` | 32–44px fluid | 1.08 | −0.02em | Section `h2` |
| `xl` | 24–30px fluid | 1.2 | −0.01em | Card titles, `h3` in long documents |
| `lg` | 20px | 1.45 | 0 | Lead paragraphs, max 60ch |
| `md` | 17px | 1.6 | 0 | Body text, max 68ch |
| `sm` | 14px | 1.5 | 0 | Meta, helper text, table cells |
| `xs` | 12px | 1.4 | +0.06em uppercase (mono only) | Eyebrows, evidence tags |

- **Sentence case** everywhere, including buttons and headings. Never use all-caps outside mono `xs` labels.
- Headlines end without a full stop.
- One `h1` per page. Don't skip heading levels.
- Lines never exceed 68ch for prose and 60ch for leads.

---

## 5. Layout, grid and spacing

### Grid

- **One frame for every page.** Since 10 December 2026 every page, at every depth, sets its content between the same two edges, the ones the home film uses. Container: `.kw-wrap`, max width **1776px** (a 1920px page), inline padding `--kw-gutter` = `clamp(1.25rem, 4vw, 4.5rem)`: 20px on a phone, 72px on a wide desktop. Past 1920px the content stays capped and centred while floors and bands still reach the screen edge.
- **Full-bleed scenes use `--kw-edge`** as their inline padding (`max(var(--kw-gutter), calc((100% - var(--kw-max)) / 2))`), so their content meets the frame. `--kw-reel-pad` and the film's `--c-pad` are this value. Never give a page, set piece or section a max width or side padding of its own; `tests/frame.test.mjs` checks for it.
- Nothing is centred in empty space. A narrow block (prose at 68ch, a lead at 60ch) starts on the frame's leading edge or in a grid column with something beside it. The CV from 1280px sets each section's heading in a label column a quarter of the width, with the section beside it.
- Columns: **4** below 640px, **8** from 640px, **12** from 1024px. Gap 24px. Use `.kw-grid` with `--span` on children, or CSS Grid `auto-fit` with `minmax(min(100%, 18rem), 1fr)` for card collections.
- Breakpoints are **mobile-first** `min-width` queries at 640, 1024 and 1280. No other breakpoints. Prefer container queries (`@container`) inside components.
- The page never scrolls horizontally at 320px. Tables scroll inside their own `.kw-scroll` wrapper.

### Spacing (4px base)

`--kw-s1` 4 · `s2` 8 · `s3` 12 · `s4` 16 · `s5` 24 · `s6` 32 · `s7` 48 · `s8` 64 · `s9` 96 · `s10` 128

| Context | Token |
| --- | --- |
| Inside a control (button, input) | `s3` vertical, `s4` / `s5` horizontal |
| Inside a card | `s5` (phone), `s6` (≥640px) |
| Between related items (label → field, title → text) | `s2` – `s3` |
| Between items in a list or grid | `s5` |
| Between groups inside a section | `s7` |
| Between page sections | `--kw-section` = `clamp(64px, 9vw, 128px)` |

Use `gap` on flex and grid parents. **Never** use margins on children to space siblings, and never mix both on the same element.

### Flex and grid conventions

- **Stack** (`.kw-stack`): vertical flex with `gap: var(--space, var(--kw-s4))`.
- **Cluster** (`.kw-cluster`): horizontal wrap flex with `gap: var(--kw-s3)` and `align-items: center`, for buttons, tags and meta.
- **Split** (`.kw-split`): two columns from 1024px (`7fr 5fr` by default). It stacks below that.
- **Cards** (`.kw-cards`): auto-fit grid with `minmax(min(100%, 18rem), 1fr)`. A row with few cards stretches to fill the frame, so no column is left empty; a single card keeps a width of 36rem.
- **Sidebar layout** (`.kw-with-aside`): content plus a sticky 16rem aside from 1024px. Use it for filters, document contents and workspaces.

### Radius, borders and elevation

- Radius: `sm` 6px (tags, inputs, code), `md` 10px (buttons, small cards), `lg` 16px (panels, large cards, preview frames), `pill` (chips, status pills).
- Borders: 1px `line`. On hover a card's border becomes `line-strong`. Never use a border thicker than 1px: that includes the coloured leading edge of a callout, an outcome line or a result, and the rule over a section. The exceptions are state marks, not borders: the 3px focus ring, the tab and current-link underline, and a `kbd` key's lower edge. Never blend two colours in a line or fill.
- Elevation: `--kw-shadow-1` for resting cards that float over content, `--kw-shadow-2` for menus, the command palette and popovers. Don't stack shadows and borders on the same element.

---

## 6. Page templates

Every page uses exactly one of these six templates. Before building a page, look up its template in the [route map](docs/design/redesign/sitemap.html).

| Template | Used by | Skeleton |
| --- | --- | --- |
| **T1 Story** | Home | The home page is a film in six scenes; see “The home film” below. |
| **T2 Index** | Work, Approach, Toolbox, Not found (404) | Page header → grouped cards, each group with one sentence on what it's for. The 404 page (`resources/views/errors/404.blade.php`) keeps the shared shell and offers search, the home page and the four destinations. |
| **T3 Catalogue** | Vault, Claude Code skills, prompt blueprints, templates, Lab | Page header → search + filter bar (sticky) → result count → card grid → empty state |
| **T4 Detail** | Case study, kit, skill, blueprint, template | Breadcrumb → title + summary + evidence tags (+ reading time) → primary action → body with sticky contents aside → related items. **Case studies** always follow: problem → what I designed → what I built → decisions and why → toughest problem → runnable workflows → **outcomes** → stack and scale, and stay readable on a phone. |
| **T5 Workspace** | Developer tools, Prompt Builder, KPI report check, workflow tester, scenarios, Livewire previews | Compact header (title, one-line task, help link) → toolbar → panes (input / result) → status bar. The same frame as every other page. |
| **T6 Document** | CV, setup guides, reports in `docs/` | Contents aside, prose at 68ch set on the frame (never centred), print stylesheet |

### The home film (`.cine`)

The home page is the one page that does not use the `kw-` component set for its body. It was rebuilt in December 2026 as a scroll-directed film, at Youssef’s request, with the rules above set aside for that page only. The header, footer, command palette and theme switch are still the shared `kw-` shell.

- **Scenes, in order:** Intro (the title card: the name at poster size as the `h1`, the claim, and the portrait standing on the TALL stack) → Thesis (band: the one sentence, alone) → Six problems (a reel of six cards, each on one part of how Youssef engineers: data modeling, debugging, security, AI agents, operations and product judgment; each card states the problem and how he handles it, with a diagram and no link; the counter over the reel is swapped as the cards pass, up going forward and down going back, M31) → Reach (four numbers, band; set down digit by digit in one run across the row, each releasing its sentence, M30) → Approach (“How I work”: six stacked habits) → Contact (a short closing band filled with `signal`: the question as the `h2` on the leading side, and at the other end two ways on and nothing else, the CV as an outlined pill, `.cine-contact__cv`, and Contact as the round magnetic button, `.cine-bigbtn`. Since 16 December 2026 the round button is an ink well (`.kw-inkwell--round`, M32): pressed, it lets out three round drops toward the title (Copy email, LinkedIn, GitHub) while the CV pill steps aside, and it stops following the pointer while it is open; up to 900px the drops are three pills in a column beside it. Without scripts it is the mail link it was. No marquee, no paragraph, no other links; removed on 14 December 2026 at Youssef's request, with the three numbered statements). The cutover scene (a legacy sheet wiping into an application) was removed on 14 December 2026 at Youssef's request: its point is already made by the thesis, the work and the proof. Don't bring it back. The Proof scene (the live approval race) was removed from the home page the same day, and so was the Proof page it had moved to (section 1). The six cards are written in the first person as a way of working, never as a comparison with other developers.
- **Opening title (M25):** on the first visit of a session the page opens on a plain `paper` screen that covers the header too. The brand lockup (`.cine-pre__brand`, the header's own `.kw-brand` markup) arrives in the middle: the mark settles and the name stands faint, then ink fills the name left to right behind a `signal` caret, as a loading bar fills. The ink holds at 82% until the portrait has loaded (2.5 seconds at most), so the title is a true loading state. The veil (`.cine-pre__veil`) then lifts like a curtain while the lockup rides up to the header brand's exact place, and the real brand takes over on the last frame. About 3 seconds on a warm connection; a click, a key or the wheel runs the rest at three times the speed. It is skipped on a return visit in the same session, on a link to one of the scenes (`/#work`), with reduced motion and with scripts off, and it clears itself after 4 seconds if the script never arrives. No counters, checklists or other copy on it. Removed in error on 14 December 2026 and restored the same day at Youssef's request. This is the one opening sequence on the site; the "preloaders and intro sequences" rejection in section 9 still holds for every other page.
- **The first screen is the film's title card (`.cine-hero`),** rebuilt on 11 December 2026 at Youssef's request. A ground line runs under the card. Above it, on the leading side: the name as the `h1` in two lines of condensed capitals (`.cine-hero__name`, weight 800, `wdth` 75, up to 312px; the one place the display face is set in capitals), and under it the claim (`.cine-hero__claim`) with the role in `strong` and the key phrase under the highlighter stroke in `marker`, kept on one line from 640px. On the other side stands the tower (`.cine-hero__tower`): the portrait's tile (`.cine-hero__tile`, the logo tile's corner, filled with `signal`) on `ul.cine-hero__stack`, the four parts of the stack as four slabs of different widths, each with its name and one word for what it does. A dimension line (`.cine-hero__dim`) measures the tower and reads “TALL stack”; the label stands beside the line, which runs unbroken in one colour. Under the ground line (`.cine-hero__ground`): two buttons of one size and shape, the header's Contact pill (`.cine-hero__go`, the work, filled; `.cine-hero__more`, the CV, outlined), and the cue to scroll (“Scroll to explore Youssef”). “TALL Stack Developer” is said once. No availability or location line.
- **The portrait** (`.cine-hero__bust`) is the cut-out photograph, clipped by the tile's sides and foot only, so the head rises over the tile's top edge. Its box is 1px larger than the tile at the sides and foot, so no hairline of `signal` shows round the foot on the dark floor. Keep it at this size: the photograph is 1024px wide and soft, the picture is 1.55 tiles wide and the tile stops at 352px, so the photograph is never shown wider than about 545px. Its cut edge was moved about 2px inward on 11 December 2026 to clear the light rim left by the studio wall, so it can stand on `signal` and over the page floor in both themes. Don't tint or blend it, and don't show it larger.
- **No slate, and nothing to grab.** The record dot, frame clock and scene line over the card were removed on 14 December 2026 at Youssef's request; don't bring them back. The fixed scene counter in the bottom corner (`.cine-scene`, “02 / 08 Thesis”) was removed the same day, on every scene. Once the card stands, the name and the portrait are still: they don't follow the pointer, can't be selected or dragged, and are not links.
- **Sizes and screens:** every size on the card follows `--h-name` or `--h-tile`, and both follow the screen's width and height together, so from 901px the card fills exactly one screen on a short laptop and on a wide desktop. From 640px to 900px the name runs the full width and the tower stands beside the claim and the two actions. Below 640px the card is one column (name, claim, actions, tower) and grows with its content.
- **How the card arrives and leaves.** M26 adds ink to a readable name, draws the ground line and settles the tile. M27 moves the parts apart as the reader scrolls away. Without scripts or with reduced motion the poster stands still.
- **Work reel.** On small screens and with reduced motion, the reel snaps to each card and the nearest card sets the counter. The final link sits outside the six numbered problems. Once scripts load, Previous card and Next card use the secondary button style above the native reel. The wide, pinned reel keeps its scroll controls.
- **Files:** `src/styles/kw/film.css` (classes prefixed `cine-`; on Laravel it loads only on the home page, through `resources/css/home.css`), `src/lib/kw/film.ts` and `film-scenes.ts` (GSAP ScrollTrigger and SplitText, Lenis), `resources/views/livewire/home.blade.php` and `src/pages/index.astro`. Copy lives in `src/data/home.json` under `film`.
- **Still binding on the film:** colours come only from `--kw-*` tokens, so both themes work and the bands invert; the three site fonts; the CSS is the resting state, so the page reads in full with scripts off and with reduced motion; one `h1`; no sideways page scroll from 320px.
- **Livewire:** nothing on the page is live. Every scene the script pins, splits or wraps sits in a `wire:ignore` block, and the layer the script creates (the cursor) goes on `<body>`.
- Other pages keep T2 to T6 and the motion catalogue in section 8. Do not reuse `cine-` classes outside the home page; the reel (below) carries the film's language to them.

### The reel: the film's language on every other page

On 9 December 2026 Youssef asked for the home film's spirit on every page, with the earlier limits set aside where they held it back. The reel is that layer. It lives in `src/styles/kw/reel.css`, loads on both stacks, and restyles the shared `kw-` markup, so a page gains it without new markup. `reel.css` is the canonical source for these parts; `kw.css` does not repeat them.

| Part | Class or hook | Rules |
| --- | --- | --- |
| **Title card** | `.kw-pagehead[data-reel]` (+ `data-reel-no`) | Opens every T2, T3 and T4 page but Work, whose first screen is its set piece (see “The Work page”). The `h1` is set in the display face at up to 116px, `wdth` 80, with the destination's name (`data-reel`: Work, Approach, Toolbox) drawn in outline behind it and its place in the run of four (`data-reel-no`, "02 / 04") at the foot. `PageHead.astro` sets both from the path through `src/lib/kw/reel.ts`; a hand-written header sets them itself. A header with a breadcrumb is one size down, a catalogue's has no minimum height, and an open Vault kit collapses it. The CV masthead and compact (T5) heads do not take `data-reel`. The eyebrow of a title card and of a section head is `signal-strong` with a 2rem rule before it. |
| **Band** | `.kw-band` | One full-width scene per page in the opposite theme: `ink` as the floor and `paper` as the text. It swaps the `--kw-*` tokens inside itself, so cards, buttons, links and status colours need no band rules. Use it for the page's summing-up (the gains on Approach, the commit count on Work). At most one per page. It exists on screen only: a printed page keeps the light palette. |
| **Band panel** | `.kw-band.kw-band--panel` | A band set inside a column, with a 20px radius, where a full-width scene will not fit: the CV's contact block and the tool switcher. It counts as the page's one band. |
| **Quiet band** | `.kw-section--band` | Now a change of floor to `sunken` with no borders, so `surface` cards lift off it. This replaces the earlier "never for whole sections" rule for `sunken`. |
| **Numbered values** | `.kw-values--no` | Values with a mono `01`, `02`, `03` above each, as on the Approach page. Allowed for a short set of parallel statements even when they are not steps. |
| **Reach** | `ul.kw-reach` | A few real figures at up to 136px with one sentence and one link each. Only figures the CV or the case-study source can back. `[data-pop]` sets them down digit by digit (M30). |
| **Scene numeral** | `.kw-bignum` | A large outlined numeral that marks a section in a run (the six Toolbox groups). It fills with `signal` while its section is pointed at or focused. Always `aria-hidden`. |
| **Run link** | `a.kw-runlink` | A bold underlined link whose arrow pulls away on hover. Use it where a button would be too heavy: inside a band, under a figure. |
| **Closing card** | `a.kw-next` (`__kicker`, `__title`, `__arrow`, `__line`) | The last thing in `main` on every page but the home page: the next of the four destinations (Work → Approach → Toolbox → CV → Work), on `signal`, with its name at up to 208px. `NextReel.astro` and `<x-kw.next>` render the same markup from `navigation.json`, where each destination carries its `line`. It is the one place `signal` is a fill outside the home film, and the one more link the reader always has at the end of a page. |

### Set pieces: one scroll-driven idea per destination

Each of the four destinations has one set piece of its own, drawn from what the page is about. They live in `src/styles/kw/scenes.css` and share one small script, `src/lib/kw/scrub.ts`.

| Page | Set piece | Class | What scrolling does |
| --- | --- | --- | --- |
| Work | **The posters** | `.wk-run` (`__stage`, `__next`) > `.wk-poster` (`--title`, `--plate`, `--phone`, `--last`; `__in`, `__copy`, `__meta`, `__line`, `__part`, `__effect`, `__go`, `__show`, `__foot`, `__ticks`, `__next`), `.wk-title`, `nav.wk-index`, `.wk-tall`, `ul.wk-layers`, `.wk-collage`, `figure.wk-shot`, `figure.wk-code`, `dl.wk-figs` | The title and the ten projects are eleven full-screen posters on alternating floors (M29). From 1024px wide and 640px tall the stage stays on screen: the next poster waits as a small card in the corner of the one on stage, the whole poster at a fifth of its size, and scrolling opens it from that corner until it fills the screen while the poster under it sinks back. Each poster then holds, and a tall capture on it is read from the top down. See “The Work page” below. |
| Approach | **The film strip** | `.ap-strip` > `article.ap-frame` (`__no`, `__title`, `__body`, `__sum`, `__points`) | Six frames between two rows of sprocket holes. Each title stands faint and fills with ink, left to right, as the frame is read; the detail rises after it. This replaces the playbook accordion on this page. |
| Toolbox | **The index wall** | `.tb-wall` > `nav.tb-rail[data-spy]` + `.tb-groups` | From 1024px the six group names stand as a sticky index in the display face; the group being read is lit and steps forward. Rendered by both `workbench.astro` and `workbench.blade.php`. |
| CV | **The drawn line** | `.cv-sheet[data-scrub]` | From 1024px a `signal` rule draws down the left edge of the document as it is read. Screen only. |

**How a set piece is built.** Mark the element `data-scrub="view"` (progress from entering the screen to leaving it) or `data-scrub="pin"` (progress across a tall section with a sticky stage). `scrub.ts` writes the progress to the custom property `--p` (0 to 1); with `data-steps="4"` it also sets `data-step`. A `nav[data-spy]` has the link to the section in view marked `aria-current="true"`. The stylesheet turns `--p` into the picture, and only under `html.kw-scrub`, which the script adds when it runs and motion is allowed. Everything outside `.kw-scrub` is the resting layout, so with scripts off or reduced motion the same content reads top to bottom. A pinned stage may be used here (the earlier "no pinning" rule is set aside for set pieces), but scroll speed and direction are never changed, and a step reached with the keyboard takes the stage from the one the scroll has reached. One set piece per page; a new page gets a new idea, never a copy of one in the table.

### The Work page (`wk-`)

The Work page was rebuilt on 14 December 2026 at Youssef's request, from the first screen to the last, and its content was rewritten the same day to show the best work in ten projects, read from their repositories. Its first set piece, a ten-sided wheel of screens (M28), was replaced later that day, again at his request, by the posters (M29). His third note that day set what the page is for: it is the page that gets him hired, so every project must show exactly what he built, layer by layer, what it changed, and his own code, with the TALL stack and his front-end work plain to see; a screen, a stack list and a role line are not enough, and no two projects may read the same. It keeps the T2 order (what this is, the items, one action each) and the shared shell and closing card, but it does not use `PageHead`, the case-file cards, the folder stack or the problem picker. Its parts live in `src/styles/kw/pages/work.css`, which is their canonical source; `kw.css` does not repeat them. Its content lives in `src/data/work.ts` (the projects and their hardest problems) and `src/data/work-detail.ts` (his part, the layers, the effect and the code). Don't bring back the wheel, its rail, the cards of “the best of each”, the commit bars or the wiring.

**What the page may say.** It names the software and the engineering only: no employer, client, department, organisation or colleague, and no abbreviation that stands for one. A project built for someone else goes under a neutral name that says what the software does. Where AI coding agents wrote most of a project's commits, its entry says so. A figure appears only if it was counted in the repository it describes. A layer, a before-and-after or a line of code appears only if the repository's history shows it is his: a code excerpt is copied from the project's own repository (only indentation is removed, and a line over 74 characters may be broken at a space), a dropped stretch is marked with a comment line, and nothing in it may name an organisation, an address, a secret or a security threshold. In the team projects the excerpts are lines from his own commits. In the products that AI coding agents wrote to his specification, the excerpt may be the agent's lines, and the poster says how the project was made. The three case studies follow the same rule since 14 December 2026: the people team in their demos is called “Personnel”, the staff records system “the staff directory”, and the maintenance example carries no repository links. `tests/workbench/case-studies.spec.mjs` checks the Work page and the three case studies for the excluded words. The case studies keep their slugs; since 14 December 2026 they sit under `/work/` with the Work page. The rest of the site follows it too: the home page, the Toolbox, the Vault kits and the scenarios use the same words, and the Vault's source IDs are published as `TR-`, `IT-` and `ST-` followed by two digits. The one exception is the CV, which names the employer once in the experience entry.

| Scene | Classes | Rules |
| --- | --- | --- |
| **The posters** | `.wk-run` (see the table above) | The first poster is the title: the page's `h1` in `.wk-title` with the page's one highlighter mark, on “the best work”, beside `nav.wk-index`, the ten projects as ten ruled links, each ending in `.wk-tall`: the letters T, A, L, L, inked where he built that layer of the TALL stack in the project. Each project's poster says, on the leading side: its number, period and how it was made; its name as the `h2`; one sentence; **his part** (`.wk-poster__part`, one sentence on his exact share); the layers he built as pills (`ul.wk-layers`: the layer in mono and the most notable piece, the four TALL layers with an `ink` border and a `signal-strong` label); **what it changed** (`.wk-poster__effect`: the before in `ink-2` and the after in bold, on a `signal` rule); and one primary button, “Open the project file”, with the case study or live site as a run link. On the other side stands the poster's picture (`.wk-collage`): a window of his own code (`figure.wk-code`, the front-end excerpt where there is one) with the project's real capture behind and above it (`figure.wk-shot`; `--phone` for a portrait phone capture, `--still` for one that already has the frame's shape), over its three counted figures (`dl.wk-figs`), which are set down once, a beat after their poster takes the stage (M30). Never a mock-up, and never a capture that shows an organisation's name or a person's data. Posters alternate floors: every other one takes the band's tokens (`.kw-band` on the poster), so the waiting card always stands out from the poster under it; this is the page's exception to “one band”. A project is a scroll position while the stage is pinned, so the page's own script marks the poster on stage (`.is-on`), the one opening (`.is-next`, `--g`) and `data-step` on `.wk-run`, and turns an index link, a link from elsewhere and a poster reached with the keyboard into that position; focus is never left on a hidden link. `button.wk-run__next` lies over the waiting card and opens it. At rest (a phone, a short screen, reduced motion, no scripts) the posters are eleven scenes in the page, top to bottom. |
| **Code window** | `figure.wk-code[data-theme="dark"]` (`__bar`, `__file`, `__note`; `--full`) | His own code, highlighted with the site's two Shiki themes. Always dark, on either floor and in either theme, by scoping the dark theme to the window. The bar names the side of the stack (“Front end” or “Back end”, `signal-strong`, mono) and what the lines do; under the code, the file's neutral label and, in the project file (`--full`), one sentence on why it is written that way. On a poster the window shows at most thirteen lines. |
| **The stack map** | `.wk-map` > `.kw-scroll.wk-map__scroll` > `table.wk-map__table` (`__corner`, `__group`, `__group--tall`) | A real table: ten projects down, nine layers across, the four TALL layers first under a `signal` rule and the five around them after (other front end, other back end, database, tests, delivery). A filled cell is a layer he built in that project and names its most notable piece; TALL cells are filled with `action`, the others with `sunken`, and an empty cell is an outline. The foot counts the projects per layer. Each project name opens its file. It scrolls inside its own wrapper on a narrow screen. |
| **The project file** | `.wk-cut[data-tabs]` > `.wk-cut__tabs` (`role="tablist"`), `article.wk-cut__panel` (`__who`, `__no`, `__name`, `__part`, `__role`, `__tags`, `__figures`, `__sec`, `__h`, `ol.wk-cut__pieces`, `__problem`, `__move`, `__go`), `ul.wk-did`, `ul.wk-effect`, `.wk-codes`, `.wk-label` | On the `sunken` floor. One project at a time: ten numbered keys (the selected one is filled with `action` and carries a `signal-on-action` line), and under them the project's outlined numeral, name, his part, stack tags and counted figures. The head of the file stands still when a key opens another project: the numeral, the name, his part and the period line are swapped from the project that was open (M31; a later project comes up from below, an earlier one down from above), the figures make a short pop (M30), and only the sections under the head rise in. Then four sections, each under a mono heading with a rule: **what I built, layer by layer** (`ul.wk-did`: one ruled row per layer, the layer in mono, the piece in the display face and one sentence on the technique); **what it changed** (`ul.wk-effect`: before and after side by side on `surface`, joined by a `signal-strong` arrow); **in the code** (`.wk-codes`: two code windows, front end and back end); and **the hardest problems** (ruled rows, not cards: the title, the problem in `ink-2` and what was built in `ink`). Mechanisms are described, never thresholds, secrets or a past weakness in a way that could be used. Without scripts the keys are hidden and all ten projects are listed. A poster's “Open the project file” button and a project in the stack map open its file here. |
| **The tally** | `.kw-band.wk-tally` > `ol.wk-tally__rows` (`__name`, `__n`) | The band under the project file. The total of his own commits at poster size, set down digit by digit on the softer spring (M30) with “commits of mine” rising after it, then one ruled row per codebase from the git history: the codebase's name set as large as its count (the square root of its share of the largest, so the smallest stays readable) beside “his of all” in mono. The type is the chart; there are no bars. The rows are set down in order as the band crosses the screen, and each row's own count pops as its row lands (M30). Codebases where AI coding agents authored most commits are left out, and the band says so. |
| **The screening** | `.wk-play` > `ol.wk-play__rows` > `li.wk-play__row` (`__from`, `__sys`, `__to`, `__screen`, `__text`), `.wk-note` | For the three projects with runnable demos: each operations problem beside the real captures of the two demos that answer it. Each capture is a link to its demo, with the demo's title, its task and a round arrow; the capture lifts when pointed at, and is read from the top down as its row crosses the screen. All six demos are on the page at once: nothing is hidden behind a choice. The row keeps the case study's slug as its `id`. The note under it says the demo data is synthetic, with the `--synthetic` evidence tag. |
| **Scene head** | `.wk-head`, `.wk-eyebrow` | The head of a scene under the posters: the title in the display face on the leading side and its sentence beside it. The eyebrow is `signal-strong` with a 2rem rule before it, as on a title card. |

### Set pieces on the pages below the destinations

Each page family below the four destinations has its own idea too. These live in the family's stylesheet, use the same `scrub.ts` helper (or a CSS scroll timeline), and follow the same rule: everything outside `.kw-scrub` is the resting layout.

| Page | Set piece | Classes | Stylesheet |
| --- | --- | --- | --- |
| Case studies | **The cut**: a pinned inverted scene where "Before" (the problem sentence) gives way to "After" (the outcome sentence) while the product screen opens from a slit to the full frame. Then a numbered chapter list, a hollow "Designed" sheet joined to a solid "Built" panel, decisions as three takes, the toughest problem as one statement, and credits above "Keep reading". The earlier sheet-over-pin (M5) is no longer used on these pages. | `CaseCut.astro`, `cs-` | `pages/case-study.css` |
| Vault | **The exploded drawing**: the four tiers as four trays of parts beside the title that lift apart as the page starts to scroll; each tray filters the catalogue. Below, a floor per tier with a large outlined T4 to T1 and each kit as a numbered part. An open kit has previous and next links. The recipe ends with its three kits sliding together. | `vx-` (`vx-stack`, `vx-floor`, `vx-no`, `vx-pager`, `vx-join`) | `pages/vault.css` |
| Claude Code skills | **The stacks**: all controls in a dark desk that stays beside the guides from 1024px; each category is a numbered chapter with a large title and an outlined count. | in `pages/catalogue.css` | `pages/catalogue.css` |
| Skill guide | **The cue sheet**: the guide's parts as numbered cues, and the example prompt on a dark stage where it prints top to bottom as it scrolls in. | `.kw-skill__stage` | `pages/catalogue.css` |
| Templates | **The drafting table**: the five templates as ruled sheets that start as one pile and are dealt across the table on scroll; picking one opens it in the reader. A swipeable row below 1024px. | `.tp-deck` | `pages/catalogue.css` |
| AI kit | **The compile**: the first blueprint's opening line with each `{{VARIABLE}}` slot filling with its default value in order on scroll. | `.ak-compile` | `pages/catalogue.css` |
| Prompt Evidence | **The scoreboard**: each recorded run as two bars (plain and structured, as a share of checks met) that run to their mark, with the signed difference set large. The figures come from the same data as the table, which stays as the accessible record. | `.ev-board` | `pages/catalogue.css` |
| Lab | **The switchboard**: the four prototype choices as large outlined lines; the chosen one is inked. | `#lab-switchboard` | `pages/catalogue.css` |
| Developer tools index | **The race and the rack**: the approval race as an inverted band with two lanes that scroll runs to "200 OK" and "409 Conflict"; the other five tools as tall numbered slots. | `dv-` | `pages/workspace.css` |
| Developer tool pages | **The bench**: a slate head with the tool's outlined number, the tool in a sunken tray with a labelled bezel, and the status bar as a dark readout. Nothing inside a tool moves, hides or animates. `WorkspaceHead.astro` takes `slate`, `slateNote` and a `strip` slot. | `ws-` | `pages/workspace.css` |
| Scenarios | **The storyboard**: the question as a title card, a sticky list of the scenario's steps that lights the one reached, and the two rates as large numerals. | `sc-` | `operations-scenarios.css` |
| KPI Report Check, Workflow tester | **The ledger** and **the rail**: a ruled strip of three numbered columns, and four connected nodes whose line draws on load. | `ws-strip` | `pages/workspace.css` |
| Prompt Builder | **The composing desk** (frame only): slate head, the section links as a numbered dark rail, and the Prompt panel's head in the opposite theme. | in `prompt-builder.css` | `prompt-builder.css` |

A page may carry more than one inverted moment where its set piece needs it (a case study has the cut, the toughest-problem panel and the closing band); the "one band" guide is for ordinary index pages.

Outlined display type (the destination name behind a title card, `.kw-bignum`) is painted stroke-first under a fill in the floor's colour (`paint-order: stroke fill`), because the variable display face has overlapping contours that a plain outline would show.

Three page families have scenes of their own, all in `reel.css`:

- **Case studies (`.kw-case`).** Each section `h2` is a scene: a mono number above it (`01`, `02`, counted in CSS), a hairline over it and a larger, tighter display size. The outcome line (`.kw-outcome`) is set as a statement in the display face. "Keep reading" is the page's band, so a case study ends band → closing card.
- **The CV (`.cv-masthead`, `.cv-sheet`).** On screen the name is set as the home page sets it: two condensed capital lines at up to 120px. Each section `h2` takes the same scene number and hairline, and Contact is a band panel. All of it sits inside `@media screen`; print rules stay in `print-cv.css` and the printed page is unchanged.
- **Tool pages (T5).** The compact `h1` is larger, and the tool switcher (`nav.kw-door--grid` in `DeveloperPage.astro`) is a band panel that lists every tool with its number in the display face; the current tool is `signal-strong`.

Cards take a 20px radius and lift 4px with a soft shadow when their title link is pointed at. Still binding on the reel: colours only from `--kw-*` tokens, the three site fonts, one `h1`, no sideways scroll from 320px, and every rule is the resting state (the only motion is M23 and the hover states, all off with reduced motion).

Every page header (`.kw-pagehead`) has: an optional mono eyebrow giving the **section name** (for example, `Toolbox · Developer tools`), the `h1`, one lead sentence that says what the reader can do here, and an optional action cluster.

---

## 7. Components

Class names use the `kw-` prefix. Blade components live in `resources/views/components/kw/`, Astro components in `src/components/kw/`, and React components in `src/components/kw/react/`. All three render the same markup and classes.

| Component | Class | Rules |
| --- | --- | --- |
| Button | `.kw-btn` + `--primary` / `--secondary` / `--ghost` / `--sm` | 44px minimum height (36px for `--sm` in dense toolbars only). At most one `--primary` per section (per screen of content). The header's Contact button is always `--secondary`. The label says exactly what happens (“Download the Laravel app”, not “Download”). External links add `↗`, downloads add `↓`. |
| Link | plain `a` | Underlined (`text-underline-offset: 0.2em`, 1px thick, `line-strong`). On hover the underline turns `ink` and 2px thick. |
| Evidence tag | `.kw-evidence` + `--tested` / `--recorded` / `--planned` / `--synthetic` / `--guide` | Mono `xs`. Says how much a claim is proven. Every demo, kit, prompt and skill shows one. “Planned” stays until an example runs, as AGENTS.md requires. |
| Status pill | `.kw-pill` + `--pass` / `--wait` / `--fail` / `--info` | Has a dot and a text label. Never colour alone. |
| Tag | `.kw-tag` | Neutral metadata (stack, category). Not clickable unless it's a filter chip. |
| Filter chip | `.kw-chip` with `aria-pressed` | The selected chip uses `action` fill and a `signal-on-action` underline. |
| Card | `.kw-card` | `surface`, 1px `line`, radius `lg`, padding `s5`/`s6`. The whole card is clickable through a stretched link on its title. Its contents run top to bottom: meta row → title (display `xl`) → description (max 3 lines) → footer cluster. |
| Work card | `.kw-card--work` | Adds role, ownership, users reached and stack. It's used for case studies only. |
| Door | `.kw-door` | A Toolbox group entry: name, one sentence, count and three example links. `.kw-door--grid` flows the links into columns (the T5 tool switcher), and a link with `aria-current="page"` gets a `signal` underline. |
| Facts strip | `.kw-facts` | A definition list of short facts, separated by 1px lines. It isn't a “big number” hero. Not used on the home page. |
| Page header | `.kw-pagehead` | See section 6. |
| Breadcrumb | `.kw-crumbs` | On T4 and T5 pages. Separator `/`, current page not linked. |
| Tabs | `.kw-tabs` | `role="tablist"`, arrow-key navigation. The active tab has `ink` text and a 3px `signal` underline. |
| Segmented control | `.kw-seg` | For 2–4 mutually exclusive view options (language, stack, viewport). |
| Input, select, textarea | `.kw-field` | Label above, helper below, error below in `fail` with an icon. 44px height. Placeholders are never labels. |
| Select | `select.kw-select` | Always a real `select`, so the keyboard, forms and the filter scripts work as the browser intends. On a page, where the browser can style a select's list (`appearance: base-select`) and the reader has a fine pointer, the field opens into its own list (M35): the list is laid over the field in `surface` with an `ink` border and `shadow-2`, each row as tall as the field (`--kw-select-h`, 44px; 36px in the preview frame's bar), the chosen row on `sunken` in bold with a `signal-strong` edge and a tick, the row under the pointer on `sunken`, the focused row with an `ink` outline. It always opens downward and is at most 22rem tall, or as tall as the screen below the field allows, and then scrolls. In other browsers and on touch screens the list is the browser's own, as before. Never styled this way inside a tool, a demo, a kit preview or a Lab prototype (`.kw-frame__stage`, `.kw-pane`, `.kw-lab__demo`). No script. |
| Header | `.kw-header` (`__bar`, `__tools`, `__contact`) with `.kw-brand` and `.kw-nav` | Sticky and always on screen, a direct child of `body`, marked `data-kw-head`. The bar floats: a pill with a 1px `line` border on translucent `surface`, with the tiled Interlock K at 42px and the wordmark (section 2a) at the start, the four links centred, and the theme switch and Contact at the end. Contact is an ink well (`.kw-inkwell--head`, M32): a secondary pill with a plus that, pressed, fills with `action` and pours the ways to reach Youssef under the bar (Copy email, which answers with M31, LinkedIn, GitHub and the English CV as PDF), on the page the reader is on. Below 640px it is a round 44px `action` button that shows the plus alone, between the theme switch and the menu. Without scripts it is the link to the CV's contact block, hidden below 640px as before, where the navigation's Contact row is the way. The ways come from `contact.ways` in `navigation.json`. The current link is `ink` with a short `signal` line under it. Below 1024px the links move into the navigation fold-out, which opens out of the menu button and lies under the bar's contents, so the brand, the theme switch and Contact stay on screen and usable while it is open (M35). Blade (`<x-kw.header>`) and Astro (`Header.astro`) render the same markup from `src/data/navigation.json`. |
| Navigation fold-out | `.kw-fold#mobile-nav` with `.kw-mobile-nav`, inside `.kw-header__bar` | Below 1024px. Replaced the navigation drawer (a modal sheet as wide as the screen) on 21 December 2026 at Youssef's request. One button, named “Navigation”, with `aria-expanded`, opens and closes it on one spot; its menu mark becomes the close mark (M33). The panel is `surface` with the bar's 1px border and `shadow-2`, its corners half the bar's height (`--kw-bar-h`: 64px, 56px below 640px). Its top trailing corner is the bar's, it is as wide as the bar on a phone and 22rem at most, and it lies under the bar's contents, which keep their places. It holds the four destinations and Contact as rows in the display face at `xl`, each a pill of at least 44px with an arrow; the current page is on `sunken` with a `signal-strong` edge. The page behind is dimmed with `ink` at 22% and never blurred, and it can still be scrolled. It is a disclosure, not a dialog: it opens on a press and closes on a second press, on Escape (focus returns to the button), on a press anywhere else, when focus leaves it, when a link is chosen and when the screen reaches 1024px. The theme switch does not close it. Opening it closes an open ink well, and opening an ink well closes it. The state is `data-nav-open` on the header (`src/lib/kw/shell.ts`). Without scripts, the `.kw-nojs-nav` disclosure offers the same links. |
| Theme switch | `button.kw-themeswitch` (`__sun`, `__moon`) | The header's only theme control: one round 44px button that shows the icon of the theme that is on (the sun in light, the moon in dark). Pressing it swaps them (M33) with a quarter turn. Not a two-sided track: that was replaced on 14 December 2026 at Youssef's request. Named “Dark mode”, with `aria-pressed`. Pressing it runs the theme sweep (M17), which opens from the button's rim so the turn is seen whole. |
| Search | `[data-ask-open]` | The Toolbox page's own button opens the command palette. The header has no search. |
| Command palette | `.kw-palette` | A modal dialog at 640px max width with grouped results, keyboard navigation and Arabic support. Results show the section name in mono `xs`. Its field is a clearable field (M34); Escape still closes the dialog. |
| Code block | `.kw-code` | `sunken`, radius `md`, Geist Mono `sm`. Filename bar with a copy button (see Copy button). Shiki themes: `github-light-high-contrast` / `github-dark-high-contrast`, for Markdown and kit source alike. `github-dark-dimmed` was rejected because its comments reach only about 3.9:1. |
| Preview frame | `.kw-frame` | Radius `lg`, 1px `line`, toolbar above (viewport, theme, direction, stack). |
| Status track | `.kw-track` | Real sequences only. Each step carries `data-state`: `done` (`ink`), `current` (`signal`), `upcoming` (`line-strong`, the default look) or `rejected` (see below). Never use `todo` as a state name: the public audit treats it as an unfinished-work marker. |
| Callout | `.kw-callout` + status modifier | Notices. Starts with a bold one-line summary. |
| Table | `.kw-table` | `sm` text, mono numbers right-aligned, header row in `sunken`, wrapped in `.kw-scroll`. |
| Empty state | `.kw-empty` | Says what's missing and offers an action (“No kits match ‘pdf’. Clear filters”). |
| Toast | `.kw-toast` | Bottom of the viewport, 4 seconds, uses the same verb as the action (“Copied”, “Downloaded”). |
| Icon swap | `.kw-iconswap` (+ `data-icon="b"`) | Two icons in one fixed square, for a control whose icon stands for a state (M33). The first icon shows at rest and the second while `data-icon="b"` is set (`setIcon()`, `tick()` in `src/lib/kw/iconswap.ts`). Always `aria-hidden`: the label or the button's name carries the meaning. The square is the size of the icons, so nothing beside it moves. Only where an icon already stands for a state that changes; never add an icon to a button so that it can swap, and never swap in an icon that disagrees with the label that stays. |
| Copy button | `.kw-btn` holding `CopyIcon.astro` and a `[data-label]` | Every button that copies code or a prompt answers in place, the same way: the copy icon becomes a tick and the label becomes “Copied” (M33 with M31), and both go back two seconds later on one timer (`copied()` in `iconswap.ts`). Its status line (`role="status"`) is then the screen-reader announcement only (`.kw-sr`); it is shown when the copy fails and the text is selected for a manual copy. Used by the Vault source reader (“Copy file”), the Vault code tabs (“Copy source”) and the skill guides (“Copy example”). The export bar's buttons keep their long labels and show the tick alone, on the button that was pressed, once the text is on the clipboard or the file has been handed to the browser. “Copy email” has no icon and answers with M31 alone. |
| Clearable field | `span.kw-clearable[data-clearable]` > `input` + `button.kw-clearable__btn` (`__ghost` while a word leaves) | A text or search field that holds one short query, with one clear button inside its end edge (M34). The button is a 44px target that shows Lucide's close mark at 14px with a 2 stroke in a 24px `sunken` disc, filled with `action` when pointed at; it is named “Clear search”, shows only while the field holds text (read from `:placeholder-shown`, so the field must have a placeholder) and is out of the tab order while the field is empty. It clears the query and nothing else, and leaves the cursor in the field. Escape clears too, except inside a dialog, where Escape belongs to the dialog. The wrapper follows the direction of what is typed, so with Arabic the button stands at the left end. Both stacks render the button from one partial (`ClearButton.astro`, `<x-kw.clear-button>`); it is `hidden` until the script starts, so without scripts the field is the browser's own. A button elsewhere that empties the field is marked `data-clears="<input id>"`. Only on the four search fields listed under M34: never on a field that holds somebody's work, a date, a number or a file. |
| Ink well | `.kw-inkwell` (`__btn`, `__label`, `__plus`, `__drops`, `__drop`, `__goo`; `--head`, `--round`) | A button that holds three to five short ways on and lets them out in place (M32). The button keeps its `href`, so it works without scripts; with them it is `role="button"` with `aria-expanded`, answers Enter and Space, and Escape closes it and returns focus. The drops are a labelled list of real links and buttons, each at least 44px, in reading order after the button. `--head`: pills that drop from the header's Contact, trailing edges aligned. `--round`: circles of 6.5rem in a row on the leading side of a round button. Both stacks render the drops from one list (`InkwellDrops.astro`, `<x-kw.inkwell-drops>`). A plus is allowed only on a button that holds several ways on: today that is Contact and nothing else. |
| Footer | `.kw-footer` (`__main`, `__lead`, `__line`, `__mail`, `__email`, `__rows`, `__row`, `__base`, `__legal`) | Top (`__main`): on the leading side one question as an `h2` at `4xl` that rises line by line (M19), starting as the page lifts off it (M12), and the email address in the display face with a `signal` line drawn under it as the footer is reached, beside a “Copy email” button (`[data-copy-text]`), which answers in place: its label is swapped to “Copied” and back two seconds later (M31), in a box that keeps its width. From 1024px two short link groups stand at the other end, level with the address, each a mono `h3` label over its links: Elsewhere (LinkedIn, GitHub) and CV as PDF (English, German); a line grows under a link on hover. Below 1024px they follow the address. Base, over one rule: the Interlock K and name, the copyright line with the MIT licence, and “Back to top”. The footer does not repeat the header: no list of the four destinations, no eyebrow, no “Contact details” link (simplified on 14 December 2026 at Youssef's request). Then the footer name. No link columns, no notices. |
| Filter bar | `.kw-filterbar` (+ `__group`, `__row`, `__grow`, `__fixed`) | T3 pages only. A surface card holding the search input, a clearable field (M34), and the labelled chip groups. Sticky under the header from 1024px. While it is pinned, its helper text and small group labels fold away (a scroll-state container query), so only the controls cover the page. |
| Result count | `.kw-results` | Directly under the filter bar: “12 of 20 kits” on the left and sort or bulk actions on the right. It updates live (`aria-live="polite"`). The count is marked `data-pop="change"`: after a filter, the number that changed makes one short pop (M30), and words that changed with it (“20 kits” becoming “5 of 20 kits”) rise in beside it (M31); words that did not change stay still. A label beside the count that names the order is swapped when the order changes (M31). |
| Legend | `.kw-legend` | A `dl` that explains evidence tags or chart marks. |
| Choice card | `.kw-choice` on a `label.kw-card` | A radio or checkbox decision that needs a sentence of consequence. The checked card gets an `ink` border and a `signal` edge. |
| Value bar | `.kw-bar > span` with `--value` | A single proportion beside its number. Never without the number. |
| Code lines | `.kw-code__line`, `--hit`, `__gutter`, `.kw-code--wrap` | Line-numbered source. The line being discussed uses `--hit`. Use `--wrap` for prose-like prompts and editable text. |
| Preview device | `.kw-device` with `data-viewport` and `data-gray` | Inside `.kw-frame__stage`. Use `data-theme` on the device to preview a theme without changing the page. |
| Track step button / rejected step | `.kw-track__btn`, `li[data-state="rejected"]` | Use the button when the reader can jump to a step. Rejected uses `fail` with a dashed ring. |
| Contents nav | `.kw-toc` or `nav` inside `.kw-aside` | T4 and T6. A list of section links with a left rule. |
| Reader panel | `.kw-reader` | A T4 reading view shown inside another page (for example, a template opened from its catalogue). |
| Document | `.kw-doc` | The T6 column: 68ch, sections spaced `s8`. It has its own print rules. |
| 60-second brief | `dialog.kw-brief` | Retired from the home page on 9 December 2026. The component stays for pages that want a one-screen summary dialog opened by `[data-open-brief]`. |
| TALL strip | `ul.kw-intro__stack` | The home intro only: Tailwind CSS, Alpine.js, Laravel and Livewire as four pills, each led by its initial in the display face. No version numbers: the stack is named, not pinned. The initials are the one place the display face appears outside a heading. |
| Intro | `.kw-intro` (`__top`, `__role`, `__stack`, `__name`, `__letters`, `__caret`, `__body`, `__copy`, `__claim`) | The home hero only. The `h1` is the name on one line, fitted to the full width of the column by `home.ts` (`[data-fit]`; two lines below 640px), at `wdth` 75. On arrival the logo's cursor (`--kw-logo-cursor`) types it in: the letters are revealed by a clip that follows the cursor across, and the cursor then rests after the name and blinks. With reduced motion the name is simply there. Above it sit the role as a mono eyebrow and the TALL strip; below it the claim in the display face at `xl` (the page's one highlighter mark), a lead, and one primary and one secondary action, beside the compare panel. It names no employer and shows no project. |
| Compare | `figure.kw-comparewrap` > `.kw-compare[data-compare]` (`__pane--legacy`, `__pane--modern`, `__bar`, `__grid`, `__note`, `__handle`, `__grip`, `__range`) | The home intro only: one table shown twice, as a shared spreadsheet and as the application that replaces it, divided by the logo's cursor. Both panes use the same grid (a bar, a head row and four rows in four columns), so the table reads as one table wherever the divider stands, and it rests on a column boundary. A full-size transparent `input[type=range]` is the control, so it works with pointer, touch and arrow keys; the panes are illustrations and `aria-hidden`. It sweeps in on arrival, and then reading down the first screen moves the divider until the sheet is modernized; both stop for good once the reader moves it. With reduced motion it rests where it starts. It is a drawn illustration of the idea, never a product screen. |
| Work stage | `.kw-stage[data-tabs][data-autoplay]` (`__list`, `__tab`, `__short`, `__title`, `__screen`, `__panel`, `__pause`) | Selected work on the home page (M7), inside the sheet over the intro. A vertical tab list of the six titles beside one screen that shows one piece at a time. The logo's cursor marks the current title. While it plays by itself a line under the current title shows the time left, and a Pause button is offered. Below 1024px the titles become a row of short pills above the screen. Without scripts every piece is listed. |
| Craft card | `article.kw-craft.kw-stage__panel` (`__kind`, `__body`, `__foot`, `__tags`) | One engineering decision on the work stage: a mono kind label, a large figure, the problem (`ink-2`) and the move that solved it (`ink`), stack tags and one secondary button to something runnable. It describes how the work was done, never who it was done for. |
| Figure | `figure.kw-fig` (`__row`, `__n` + `--hit` / `--pass` / `--fail` / `--wait` / `--muted` / `--lock`, `__arrow`) | A small diagram made of labelled mono nodes and arrows on `sunken`, with a mono caption. Use it to show a mechanism (two writers and one winner, one formula in two engines). Status colours keep their meaning from section 3. No invented numbers. |
| Values | `ul.kw-values` | Three or so short statements, each with a 1px rule above, a display `xl` title and one paragraph. Inside the thesis band the rule and text take the band's colours. |
| Deck | `.kw-deck`, `.kw-checks`, `.kw-console` | Retired on 14 December 2026 with the Proof page, the only page that used it. Don't reuse these classes. |
| Playbook | `.kw-playbook[data-accordion]` > `.kw-play` (`__head`, `__title`, `__sign`, `__body`, `__inner`, `__summary`, `__detail`, `__points`) | How Youssef works: six rows with display `2xl` titles, one open at a time. The open row is `ink` with a `signal` line drawn across its top and a minus in its sign; it shows a summary, three specifics and a link to evidence. Each head is a `button` with `aria-expanded`. Without scripts every row is open. |
| Doors | `.kw-picks` > `article.kw-pick` (+ `--lead`; `__chips`, `__meta`, `__shows`, `__link`) | The Toolbox on the home page: three entries only. From 1024px they stand side by side as doors of one height; the one pointed at or focused opens wide and shows what it holds, and the first is open until then. A closed door still shows its label and name in full. Each says what it shows about how Youssef works. The whole door is the link. Below 1024px they are stacked cards. |
| Showcase | `.kw-showcase` | Retired on 9 December 2026: the home hero no longer shows project screens. Don't reuse it. |
| Thesis | `.kw-thesis` (+ `--band`) > `.kw-thesis__text` with `.kw-thesis__key` | One statement per site (home). Words fill in as they're read, and the key phrases fill with `marker` (M14). On the home page it is the band: the page's one full-width section on `action`, set at `4xl`, with the values list under the statement in the same band. |
| Product screen | `figure.kw-screen` (`__bar`, `__dots`, `__url`, `img`, `figcaption`) | A **real** capture of a runnable demo in a browser frame. Use `--focus` to crop to the working area and `--ratio` for shape. Captures come from `docs/design/redesign/capture-screens.mjs`, which writes a JPEG and a WebP copy; the component offers the WebP first through `<picture>`. Never use mock-ups or stock imagery. |
| Outcome line | `.kw-outcome` | The first line under every case title: the result in one sentence, with a `signal` rule on the leading edge. State only outcomes recorded in the case-study source. |
| Case file | `.kw-card.kw-casefile` (`__main`, `__facts`) | A work card with story, outcome and facts on one side and a product screen on the other. Used in folder stacks (M6). It must stay shorter than the viewport on desktop. |
| Language switch | `.kw-lang` | Retired on 9 December 2026. The site is in English only. |
| Dock | `.kw-dock` | Retired on 9 December 2026. See section 2. |
| Disclosure | `details.kw-details` (+ `--ruled`) | A native disclosure with a 44px summary. The summary stays `display: list-item` so the disclosure marker shows. `--ruled` adds a hairline above, for use inside panes. |
| Bulleted list | `.kw-bullets` | A plain disc list with `ink-3` markers, for short lists in T4 detail pages. |
| Paths and pairs | `.kw-paths`, `.kw-pairs` | A mono list of file paths, and a two-column `dl` of keys and values inside a card. Both wrap long values. |
| Link switch | `.kw-switch` | Links between sibling pages (for example, a kit's stacks), drawn like `.kw-tabs` with `aria-current="page"`. Use `.kw-tabs` when the panels are on the same page. |
| Kit stage | `.kw-kit-stage` | Wraps a published kit that Livewire renders. The kit view has no classes, so the stage styles its buttons, fields and dialog like `kw-btn`, `kw-select` and `kw-brief`. |
| Footer name | `.kw-footer__name` | The full name, fitted edge to edge, revealed by the curtain footer. Use it only in the footer. |

**Demo internals.** A runnable demo (a leave-quote calendar, a status-gate mock) may keep a page-scoped `<style>` only for parts that exist nowhere else. It must sit inside a `.kw-frame` or `.kw-pane`, use only `--kw-*` tokens and use `kw-` names, and it starts with the comment `/* Demo internals */`. If a second page needs the pattern, move it into `kw.css`.

**Where the styles live.** `src/styles/theme.css` holds the tokens (and the legacy aliases, below). `src/styles/kw/components.css`, `shell.css` and `motion.css` hold everything reusable and load on both stacks: Astro through `src/styles/tokens.css` and Laravel through `resources/css/workbench.css`. Rules that only one family of pages needs live in `src/styles/kw/pages/` and are imported by those pages: `vault.css` (catalogue, kit detail and source pages), `catalogue.css` (skills, AI kit, Prompt Evidence, templates and Lab), `workspace.css` (T5 extras), `case-study.css` (case studies and their `.sandbox` demo controls) and `work.css` (the Work page). Name a page file after its family, never after a task. A React tool keeps its own stylesheet beside it; the developer tools share `src/components/tools/developer-tools.css`. `tests/kw-styles.test.mjs` checks every one of these files for raw hex colours and external requests.

**Legacy aliases.** `theme.css` still defines the earlier names (`--bg-canvas`, `--ink-primary`, `--accent-primary` and so on) with Blueprint values, so older component files and demos read correctly. Don't use them in new CSS; replace them with `--kw-*` when you touch a file.

**Theme scoping.** `data-theme="light"` or `data-theme="dark"` works on any element, not only `<html>`. Use it for previews and for side-by-side specimens.

**Layout properties don't inherit.** `--space`, `--min`, `--cols` and `--panes` are registered with `inherits: false`, so a nested stack takes its default gap unless it sets its own.

### Icons

Use **Lucide** (`lucide-react`, or inline SVG copied from Lucide for Blade and Astro) at 18px or 20px with a 1.75 stroke in `currentColor`. Icons sit beside text and never replace a label, except the theme switch and close buttons, which carry `aria-label`. An icon that stands for a state changes with it, by an icon swap (M33); the export bar's small buttons keep Lucide's 15px icons at its default stroke, and a clearable field's button holds the close mark at 14px (M34).

---

## 8. Motion: “the review”

Every animation on this site comes from one idea: **a reviewer reading a file and marking what matters.** Pages arrive with a highlighter swipe. Content rises as the reader reaches it. A counted figure is written down digit by digit. A word that changes is struck and the new one written on the same line. A query that is cleared is rubbed out from its end. What has been done is ticked off where it was asked for. A button that holds several ways on lets them out as drops of the same ink. A menu is unfolded from the control that holds it, like a folded note opened on the desk. Sections slide over one another like papers on a desk. Code is read line by line. If a motion doesn't express reading, marking, stacking or a real sequence, it doesn't belong.

### Tokens

| Token | Value | Use |
| --- | --- | --- |
| `--kw-fast` | 120ms | Hover, press, focus |
| `--kw-base` | 200ms | Menus, tabs, chips |
| `--kw-slow` | 320ms | Panels, palette, header hide and show |
| `--kw-enter` | 900ms | One word of a rising headline or heading (M3, M19) |
| `--kw-mark-dur` | 700ms | Highlighter stroke |
| `--kw-page` | 650ms | Page-to-page view transition |
| `--kw-ease` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Default |
| `--kw-ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Arrivals: rises, wipes, morphs |
| `--kw-stagger` | 70ms | Delay step between siblings (`--i` × stagger) |
| `--kw-line-step` | 120ms | Delay between two lines of a rising heading (M19) |
| `--kw-pop` | 720ms | One digit of a number pop-in (M30) |
| `--kw-spring` | `linear()` curve, peaks at 108% | The pop: a digit passes its full size once and settles |
| `--kw-spring-soft` | `linear()` curve, peaks at 101.5% | The same at poster size, where 8% would push a digit into the line above |
| `--kw-swap` | 300ms | The new text of a text swap arriving (M31) |
| `--kw-swap-out` | 200ms | The old text of a text swap leaving |
| `--kw-dissolve` | 280ms | One letter of a cleared field leaving (M34) |
| `--kw-fold` | 420ms | A menu's outline opening from its control (M35); it closes over `--kw-base` |

### Pattern catalogue (the only motion allowed)

| ID | Pattern | How | Where |
| --- | --- | --- | --- |
| M1 | **Highlighter wipe page transition** | Cross-document View Transitions (`@view-transition { navigation: auto }`). The new page is revealed by a skewed clip-path swipe while the old page sinks slightly. The header stays still (`view-transition-name: kw-header`). Both layouts carry Speculation Rules that prerender a same-site page when its link is hovered or pressed, so the page is shown at once and the wipe starts without a wait. A prerendered page holds all its motion until the reader opens it (see “Prerendered pages” under Rules). The heavy tool pages (`/developer/*`, `/lab/*`, `/vault/preview/*`) are only prefetched; downloads, raw files and new-tab links are left alone. | Every page |
| M2 | **Title morph** | The clicked card's title gets `view-transition-name: kw-title` before navigation, and the destination `h1` carries the same name. | Card → detail pages |
| M3 | **Headline rise** | The page title's words rise through masks, 55ms apart after 80ms, each over `--kw-enter` on `--kw-ease-out`. The words are wrapped when the page is built (`wrapPageTitle` in `src/lib/kw/pure.ts`, called by `src/middleware.ts` for every Astro page): each word is `<i class="kw-w"><i style="--i:N">word</i></i>`, and the `h1` takes the class `kw-rise` and `--n`, its word count. The rise is plain CSS, so it starts with the first paint and needs no script: a title is never painted and then taken away. When the last word lands, `src/lib/kw/rise.ts` takes the wrappers out (the class becomes `kw-risen`), so the title is plain text again: it can be found with find-in-page, selected, and it wraps freely. A highlighter mark in a rising title is drawn by CSS after the words (`kw-mark-in`, delayed by `--n` × 55ms + 700ms), never on an empty line. A title the build did not wrap (a Laravel page) is wrapped by the script only if the page was first painted less than 300ms ago; otherwise it stays as it is. A title that morphs from a card (M2) is not raised as well (`html[data-kw-morph]`). The home name (`.kw-split-ready`) belongs to the home film and is not part of this. | The page `h1`, once per load |
| M4 | **Reveal on reading** | `.kw-reveal` elements rise 24px and fade in as they enter the viewport. Use the scroll-driven `animation-timeline: view()` where supported, with an IntersectionObserver fallback. Grid children stagger by `--i`. A section head (`.kw-sechead`) whose heading is marked `data-rise` is not faded as one block: the heading rises (M19) and everything beside it keeps this fade. | Section heads, cards, doors, facts |
| M5 | **Sheet over** | A section with `.kw-sheet` slides up over a pinned predecessor (`.kw-pin`), which scales to 0.96 and dims as it's covered. The sheet has an `lg` top radius and `shadow-2`. | Home intro → selected work, case-study header → body |
| M6 | **Folder stack** | `.kw-stack-cards > *` are sticky with an offset of `--i` × 28px, so each card overlaps the one before. A covered card scales down by up to 5% and dims. | Not in use since the Work page was rebuilt (14 December 2026); kept for a page that needs it |
| M7 | **Work stage** | The stage shows one piece and moves to the next by itself every 7 seconds while it is on screen. The piece arrives in order: its figure is wiped in and assembles node by node, then the words rise. It waits while the reader points at it or focuses inside it, and stops for good once they choose a title, press an arrow key or press Pause. With reduced motion it never plays by itself and pieces change at once. No pinning and no scroll distance of its own. | Selected work on Home |
| M8 | **Scrollytelling code** | `.kw-story` keeps a sticky code panel on one side. As each step on the other side becomes active, it highlights its real source lines. | The approval race in the developer tool. |
| M9 | **Retired** (2 December 2026) | The pointer-tracking spotlight was a radial gradient, which Blueprint rejects. Cards respond to hover only through their `line-strong` border. Don't reuse the ID. | — |
| M10 | **Count-up** | `[data-count]` numbers count from 0 when revealed, using tabular numerals so the width never jumps. | Not in use on the site's pages since 16 December 2026, when M30 replaced it on Home and Work at Youssef's request: a count-up shows values that were never counted on its way to the true one. Kept for a figure whose climb is the point. Never on the same figure as M30. |
| M11 | **Reading progress** | A 3px `signal` bar shows reading progress. The header stays on screen at all times; once the page has moved it takes a stronger border. | Every page. The theme switch lives in this header, not the footer. |
| M12 | **Curtain footer** | From 1024px the footer sits beneath `main`, which lifts away to reveal it. | Every page |
| M13 | **Retired** (9 December 2026) | Reviewer mode and its dock were removed. Don't reuse the ID. | — |
| M14 | **Thesis fill** | As `.kw-thesis__text` scrolls into the viewport, words go from `ink-3` to `ink` and the key phrases fill with `marker`. On the home film the fill runs from the moment the sentence enters the screen and is complete once the whole sentence is on it. | Home only |
| M15 | **Screen rise** | `.kw-screen` tilts up from a 9° perspective and settles as it's revealed. | Product screens |
| M16 | **Retired** (9 December 2026) | The hero showcase was removed. Don't reuse the ID. | — |
| M17 | **Theme sweep** | Pressing the theme switch starts a same-document view transition: the new theme opens as a circle from the rim of the switch (its radius plus 3px, `--kw-sweep-r`) over 1250ms, easing in and out, so the switch is in the new theme from the first frame and its icon swap (M33) is never cut by the circle's edge. Without view transitions, or with reduced motion, the theme changes at once. | Every page |
| M18 | **Typed name** | The home name is revealed left to right by a clip that follows the logo's cursor, over 1150ms; the cursor then blinks. | Home intro, once per load |
| M19 | **Heading rise on reading** | A heading marked `data-rise` waits under its masks and rises line by line when it is reached, 12% into the window, once (`src/lib/kw/rise.ts`). Each line starts `--kw-line-step` after the line above, the words on one line 45ms apart, and each word travels its own height, tilted 3°, over `--kw-enter` on `--kw-ease-out`. The lines are measured at the moment it starts, so it follows the wrap at any width. Inline markup is kept, and a part another pattern owns (`[data-pop]`, `[data-swap]`, `[data-count]`) is not wrapped. When it lands the wrappers are taken out and the heading is plain text again; there is no `aria-label` and no hidden copy. A heading already on screen when the script starts late is left as it is. The footer line lies under the page (M12), so it starts when the page's lifting edge has cleared the upper half of the line, not when it is merely inside the window. Transform only. | The footer line on every page; on Developer the two section headings and the tool switcher's heading on the seven tool pages; the nine chapter titles of the Claude Code skills index; three scene heads on Work; the chapter headings of the case studies and “Keep reading”; the Vault recipe's four section headings; Prompt Evidence's two section headings; “What a team gains” on Approach. Only a heading that opens a section, set at 40px or more, and not moved by something else. Never on the skill guide pages, the CV, a card title, a paragraph, anything inside a tool, a demo or a reader panel, a heading a set piece or the home film already moves (the Work posters, the Approach frames, the Toolbox groups, the Work tally, Home's `data-cine-rise` headings), or text that Alpine or Livewire fills. |
| M20 | **Retired** (14 December 2026) | The deck's travelling tab line and its console run were removed with the Proof page. Don't reuse the ID. | — |
| M21 | **Opening row** | A playbook row opens by growing its grid track from `0fr` to `1fr` over 560ms while its content fades in, and the `signal` line is drawn across its top. | Playbook |
| M23 | **Title drift** | The outlined destination name behind a title card drifts down and sideways as the first screen scrolls away, through a scroll-driven animation (`animation-timeline: scroll(root)`). Where that is unsupported, or with reduced motion, it stays still. | Title cards |
| M24 | **Set pieces** | The four scroll-driven set pieces in section 6 (the posters, the film strip, the index wall, the drawn line), driven by `--p` from `scrub.ts`. Transform, opacity and background position only. Off with reduced motion. | One per destination page |
| M22 | **Doors** | The door that is pointed at or focused grows (`flex-grow`) over 700ms while the others narrow, and its content fades up once it is wide. | Toolbox doors on Home |
| M25 | **Opening title** | The brand lockup fills with ink in the middle of a full-screen `paper` cover, then moves and scales onto the header brand while the cover lifts (see “The home film”). Transform, opacity and clip-path only. Off on fragment links and with reduced motion. | Home, once per session |
| M26 | **Title card** | One `signal` cursor builds the home title card. It stands up at the start of the name, which waits as a drafted outline, and inks it in left to right (a clip uncovers an ink copy, as in M25). It then leaves the name, lands on the stack, which has been built from the ground up meanwhile, and opens into the portrait's tile; the portrait rises out of it. The claim rises line by line and the highlighter runs last. The cursor is the tile itself, moved and scaled from its resting place, so nothing is laid out again. About 3 seconds. Transform, opacity and clip-path only. Off on fragment links and with reduced motion. | Home title card, on every load |
| M28 | **Retired** (14 December 2026) | The wheel, a ten-sided drum of screens in CSS 3D on the Work page, was replaced by the posters (M29) at Youssef's request. Don't reuse the ID. | — |
| M29 | **Poster opening** | The Work page's stage holds eleven full-screen posters. The next poster is drawn whole at a fifth of its size in the stage's lower corner; on arrival the first card slides into its corner (900ms). While the stage is pinned, each poster has one stretch of scroll: it holds for the first half, then the waiting card grows from its corner until it is the stage (its radius and shadow thinning to nothing) while the poster under it scales back to 94% and rounds its corners. The script eases the scroll position a little each frame, so a mouse wheel's steps become one move; the opening follows the scroll and runs back with it. During a hold the outlined numeral drifts and a tall capture moves up inside its frame. Transform and opacity only, on real content: no drawn scene. Off with reduced motion, where the posters are scenes in the page. | Work |
| M30 | **Number pop-in** | A figure marked `data-pop` is set down digit by digit (`src/lib/kw/pop.ts`). Each digit starts at 20% of its size, 0.3em under the baseline and clear, grows from its foot on `--kw-spring`, passes full size once (108%) and settles within `--kw-pop`; digits start 80ms apart in reading order, so the number shown is the true one from its first digit. The digits are wrapped only while they move (`i.kw-pop__d` inside one `i.kw-pop__n` a number, which keeps them on one line and in order on a right-to-left page), and the plain text is put back after. Five modes: `data-pop` (once, at 60% in view), `"lg"` (the same on `--kw-spring-soft`, 110ms apart, for poster size), `"held"` (the page starts it with `pop()`), `"shown"` (a short pop, 60% to 100% in 420ms, each time its tab panel opens) and `"change"` (the same short pop for the numbers that changed when another script rewrites the text). `--kw-pop-at` delays a figure, so several can land as one run. Ink only: no colour, glow or blur on landing. Transform and opacity only. | Home Reach; on Work the tally total and row counts, the poster figures and the project file figures; the result counts of the Vault, skills, templates and prompt blueprints. Never in a table, a tool, the CV or running text, and never on a label such as “02 / 04”. |
| M27 | **Tower parting** | Once the card stands it holds still: nothing on it follows the pointer. From 901px, as the card scrolls away, the words lift and dim and the tower's parts rise apart. Transform and opacity only. Off with reduced motion. | Home title card |
| M31 | **Text swap** | A label that changes in place is swapped, not replaced (`src/lib/kw/swap.ts`). The part that changed lifts 0.55em off the line, fades and softens by 3px within `--kw-swap-out`, while its replacement rises from the same distance on the other side over `--kw-swap`, starting 60ms in, so the two share the screen for 140ms. The letters both labels start with hold still (“Cop” in “Copy email” → “Copied”; the 0 in 01 → 02), from two letters up or any shared leading digit. Direction says which way the reader moved: up to confirm or go forward, down to go back. Three uses: a **label** on one line; a **line** (a heading or sentence), which leaves whole in 150ms and arrives word by word, at most 34ms apart, rising 0.38em; and a line with nothing to replace, which only arrives. A button is held at its widest label (`hold`, a `min-inline-size` set once and never animated), so its edges never move. The element's text is the new label from the first frame: the old part is drawn from `data-text` on an `aria-hidden` span, the spans exist only while they move, and the plain text is put back after. A script with joined letters (Arabic) is never cut: it moves whole. No bounce, no colour, no scramble: only the two real labels are ever shown. Transform, opacity and a 3px blur only. | The footer's “Copy email” button; on Work the project file's numeral, name, part and period line when a key opens a project; on Home the reel counter and the pointer's label; the Vault's order label, and the words of a result count that changed (its numbers keep M30); the copy confirmations of the Vault source reader, the skill guides and the export bar. Never on text that does not change, on an error or empty-state message, inside a tool or a demo, or on the same characters as M30. |
| M32 | **Ink well** | A button marked with a plus holds three to five ways on (`src/lib/kw/inkwell.ts`). Pressed, the plus turns 135° into a close mark and the ways pour out of the button as one liquid shape: each drop starts inside the button at 82% of its size, travels to its resting place over 640ms on `--kw-spring` (it passes the place by 8% and settles), 70ms after the drop before it, and stays joined to its neighbour by a neck that thins and snaps. Its label rises 6px into it over 240ms once it is nearly still. The liquid is a fixed SVG filter, a blur cut back to a hard edge, on a layer that holds only flat shapes in one colour; nothing soft is ever shown, no text sits under it, and the layer is removed when the drops land, so at rest they are ordinary sharp buttons. On the way back the labels go at once and the ink is drawn in over 360ms, the farthest drop first. A drop is `action` with `on-action` text and carries a 2px `paper` ring, also drawn by the filter, so it stands off a floor of its own colour; on the home film's last scene the drops take that scene's deep tone and no ring. A neighbour marked `data-inkwell-yield` steps aside by as much as the drops cover it. One well is open at a time; it opens on a press, never on hover or by itself, and closes on a second press, Escape, a press elsewhere or focus leaving it. Transform and opacity only; the filter itself is never animated. | The header's Contact pill on every page; the round button of the home film's last scene. Never on a button with one action, never for a panel, a form or running text, and never inside a tool or a demo. |
| M33 | **Icon swap** | An icon that stands for a state changes with it (`.kw-iconswap`, `src/lib/kw/iconswap.ts`). Two icons share one fixed square. The one that is off rests at half size, clear and softened by 3px; when the state changes it leaves that way within `--kw-swap-out`, speeding up, while the other grows from half size to full over `--kw-swap`, starting 60ms in, so the two share the screen for 140ms and their lines never read as a scribble. It is the clock of M31, so an icon and the label beside it change as one. A confirmation (the tick after a copy or a download) goes back the same way two seconds later. The theme switch adds a quarter turn. No bounce, no colour, no drawn-on stroke, no spinner in between: ink at half size. Transform, opacity and a 3px blur only. Marks that share their strokes (a plus and a minus, a plus and a close mark, a chevron) turn instead (M21, M32) and are not swapped. | Copy buttons (Vault source reader, Vault code tabs, skill guides); the export bar of Templates and the AI kit; the theme switch; the menu button of the navigation fold-out. Never on an icon that points somewhere (→ ↗ ↓, a chevron), on a status mark, an evidence tag or an error, on a download link the page cannot confirm, on a button whose label would then disagree with its icon (“Filters”), or inside a tool or a demo. |
| M34 | **Clear dissolve** | A clearable field is emptied in the frame its clear button is pressed (`.kw-clearable`, `src/lib/kw/clearable.ts`): the page's count and list start to update and the next letter typed is the only text in the field. A copy of what the field held stays on it, `aria-hidden`, and is rubbed out from its end: each letter drifts 0.4em towards the button, lifts 0.25em, softens by 5px and fades within `--kw-dissolve`, speeding up, the last letter first and the others 22ms apart (closer for a long query, so the whole run stays under half a second). The button leaves at the same moment the way an icon is put away in M33, and the placeholder fades back in once the last letter is gone. Arabic leaves word by word, towards the left, so no letter is cut from the ones it joins. Typing while a word is leaving removes the copy at once. A button elsewhere that empties the field (“Clear filters”, marked `data-clears`) makes the word leave the same way. A query too long to fit the field is simply cleared. Ink only: no particles, no colour, no bounce. Transform, opacity and a 5px blur only. | The search fields of the Vault, the Claude Code skills and the prompt blueprints, and the command palette on every page. Never on a field that holds more than a query (the Prompt Builder, a tool's text area), on a form inside a demo, inside a Vault kit preview, or on a date, number or file field. |
| M35 | **Fold-out** | A control that holds a short list opens into it: there is one surface, not a button and a box. The list's panel stands at full size from the start, clipped to the control's own box (`clip-path: inset(… round …)`), and the clip opens to the panel's edges over `--kw-fold` on `--kw-ease-out`, fast at first and then settling; it ends outside the panel so that the panel's shadow shows only once it is open. The control does not move, and what stands on it stays readable. In the navigation the five links rise 12px into place and fade in, 45ms apart, starting 110ms in, and the menu mark becomes the close mark on the clock of M33. Closing takes `--kw-base`, speeding up: the links go first and the outline draws back into the control. A link can be pressed from the first frame. In a select the list unfolds downward from the field's box, its first row where the value stood, and closes at once when a row is chosen. No bounce, no stretch, no scale, no blur. `clip-path`, `transform` and `opacity` only: no width or height is animated. | The navigation below 1024px on every page; a page-level `.kw-select` where the browser supports a styled list and the pointer is fine (the Vault's three filters, the Agent and Category fields of the Claude Code skills, the preview frame's “Preview implementation”). Never on a control with one action, on the command palette or any dialog (it has no single control to open from), on the Contact ink well (M32 is its opening), on a list too long to be a menu without scrolling inside 22rem, or inside a tool, a demo, a kit preview or a Lab prototype. The header from 1024px keeps its four links: never add a dropdown so that it can fold out. |

### Rules

- **Animate only `transform`, `opacity`, `clip-path` and `filter`.** Never animate layout properties, with two named exceptions that each move one property on one component: M21 (`grid-template-rows` on a playbook row) and M22 (`flex-grow` on a door). Scroll handlers are passive and batched with `requestAnimationFrame`.
- **Reading always wins.** No animation may delay a link, hide content that's already in view, or move text while it's being read. Text the reader can already see is never taken away to be raised. Content is visible without JavaScript.
- **No scroll hijacking.** Scroll speed and direction are never changed. Pinned sections use `position: sticky` only (the Work posters are a sticky stage inside a tall section). Links to a place on the same page scroll smoothly (`scroll-behavior: smooth`) unless motion is reduced.
- **One set piece per screen.** M5–M8 never share a viewport.
- **Reduced motion:** with `prefers-reduced-motion: reduce`, M1 becomes a 150ms cross-fade, M3–M5 and M10 are off (content shows in its final state), M6 shows a plain list, M7 never plays by itself, M17 is instant, M18 to M22, M25 to M27, M29, M30, M31, M32, M33, M34 and M35 are off (content shows in its final state; a fold-out is simply open or closed; a rising heading is plain text and is never wrapped; a swapped label simply changes, in a box that is still held; a swapped icon simply changes; the drops of an ink well are simply there, and no liquid layer is built; a cleared field is simply empty, and its clear button shows and hides at once), and M8 keeps its line highlighting but jumps instead of animating.
- **Prerendered pages:** a page the browser renders ahead (M1) is out of sight, sometimes for minutes, and sometimes it is never opened. Nothing on it may start a clock or leave a trace before the reader sees it. While `document.prerendering` is true, the inline script at the top of each layout's `<head>` sets `data-kw-wait` on `<html>`, and `html[data-kw-wait] *` holds every CSS animation on its first frame (`animation-play-state: paused`). Scripts start through `whenShown()` (`src/lib/kw/shown.ts`): `initKw`, Alpine and Livewire all wait for `prerenderingchange`, then run before the first frame the reader sees. Any new load-time effect (an animation, a timer, a count-up, an autoplay, a “seen once” flag in storage, focus, a network write) must start inside `initKw` or its own `whenShown()` call, never at the top of a module or in an inline script. React islands and a page's own listeners may still load ahead, as long as they start no clock and leave no trace. Browsers without prerendering never set the attribute and start at once.
- **Budget:** at most 1 set piece and 12 revealed elements per viewport. A figure set down by M30 counts as one element, however many digits it has. No library over 15kB for motion. Everything here is native CSS plus `kw.js`.

---

## 9. Writing

### Language

The site is in English only. The language switch and the on-page German copy were retired on 9 December 2026 and their inert `data-de` attributes removed on 10 December; the German CV stays as a PDF download and as the CV's "Deutsch / DACH" print format.

Two tools work in a second language because that is what they do, not because the site is translated. The Prompt Builder has an "Interface language" setting (English or Arabic, stored on the device), since it writes and exports Arabic prompts; Prompt Evidence shows the recorded Arabic runs. Both mark Arabic with `lang="ar"` and `dir="rtl"`. Don't add a language setting anywhere else.

### Rejected patterns

These were researched and rejected for this site (see [INSPIRATION.md](docs/design/redesign/INSPIRATION.md)): preloaders and intro sequences (the home film's opening title, M25, is the one exception, at Youssef's request), WebGL or 3D heroes (the Work page's posters, M29, are flat CSS transforms on the real content, at Youssef's request; a drawn or rendered 3D scene is still out), a dark background with one hot accent, bento grids, a portrait hero (the home title card shows the portrait at tile size, at Youssef's request; a portrait that fills the first screen is still out), purple or neon glows, gradients, glows and pointer-tracking lights in brand colour (only the transparent hard edges that draw the highlighter stroke are allowed), and template layouts. Each one either delays a recruiter or makes the site look like the crowd.

### Copy rules

- Write from the reader's side: “Read my CV”, “Try the leave quote”, “Download the Laravel app and tests”.
- Use plain English, active voice, sentence case and no exclamation marks.
- Say who did what precisely and honestly (“Co-built”, “Solo build”, “≈80% of the code”), as the case-study data already records.
- Errors explain what happened and how to fix it. Empty states offer the next step.
- Every synthetic figure carries a `--synthetic` evidence tag. The home page shows no demo screens, so it carries no synthetic-data label.
- The home page describes engineering: the problem, the move and the proof. It doesn't describe an employer, a job title held or a department served.

---

## 10. Accessibility and quality floor

- WCAG 2.2 AA minimum. Body text contrast 7:1.
- Visible focus on every interactive element: a 3px `ink` outline at 2px offset, plus an 8px translucent signal halo, `color-mix(in srgb, var(--kw-signal) 70%, transparent)` (`.kw-focus` / `:focus-visible`).
- Touch targets 44×44px minimum.
- Use logical properties only (`margin-inline`, `padding-block`, `inset-inline-start`), so RTL works without overrides.
- Every page has landmarks (`header`, `nav`, `main`, `footer`) and a unique `<title>` in the form `Page — Kharbout Works`. There is no skip link: it was removed on 14 December 2026 at Youssef's request.
- Images have `alt` text. Decorative SVGs get `aria-hidden="true"`.
- Print: the CV and documents hide navigation and print in ink on white.

---

## 11. Checklist before you finish any UI change

1. Only `--kw-*` tokens are used. No raw hex, px font sizes or ad-hoc shadows.
2. The page uses one of the six templates and has one `h1`, at most one primary button per section, at most one highlighter mark and at most one `.kw-band`. Every page but the home page ends with the closing card.
3. It works at 320, 640, 1024 and 1440px wide, in light and dark themes, and in RTL where Arabic appears.
4. Keyboard only: every control is reachable with a visible focus ring.
5. The copy follows section 9, and evidence tags are truthful.
6. If you needed a new token or component, you added it to this file and to `kw.css` in the same change.
