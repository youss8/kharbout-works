# Marked Up rollout — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace every page's current look and markup with the “Marked Up” design system on both production stacks: Laravel/Livewire (`/`, `/workbench`, `/vault/livewire/status-gate-lifecycle`) and the Astro build in `dist/` (every other URL, and the static Vercel deployment). Keep every existing behaviour, URL, download and test-covered capability working.

**Architecture:**
- `src/styles/theme.css` stays the only token source. It gains the `--kw-*` tokens and keeps the legacy token names as aliases holding the new hex values, so about 30 component stylesheets, the Vault kits and the Tailwind `@theme` utilities restyle automatically.
- A new `src/styles/kw/` folder holds the component and motion layers, ported from `docs/design/redesign/kw.css`, and both stacks import it.
- Behaviour from `kw.js` becomes typed modules in `src/lib/kw/`. The Astro entry (`src/alpine.js`) and the Laravel entry (`resources/js/workbench.ts`) both start them.
- Each shell (header, footer) exists twice with identical markup: as Astro components in `src/components/kw/` and as Blade components in `resources/views/components/kw/`.

**Tech stack:** Laravel 13, Livewire 4, Alpine 3, Tailwind v4 (`@tailwindcss/vite`), Astro 7, React 19, TypeScript, Playwright, PHPUnit, `node --test`.

**Spec:** `DESIGN.md` (rules) plus `docs/design/redesign/` (reference implementation: `kw.css`, `kw.js` and one concept page per template; the route map is in `sitemap.html`). `docs/design/redesign/INSPIRATION.md` explains the choices. Executors read both. **Where this plan and DESIGN.md disagree, this plan wins, and Task 1 updates DESIGN.md to match.**

## Global constraints

- Use only `--kw-*` tokens (or the legacy aliases in old component files) in CSS. No new raw hex outside `theme.css`. No new px font sizes.
- Fonts are self-hosted with Fontsource only: `@fontsource-variable/bricolage-grotesque@5.3.0`, `@fontsource/atkinson-hyperlegible-next@5.3.0`, `@fontsource-variable/geist-mono@5.3.0`, `@fontsource/ibm-plex-sans-arabic@5.3.0`. **No Google Fonts or any other external request.** `scripts/audit-public.py` fails on any external non-`<a>` reference.
- Theme: the default is **light**, and `prefers-color-scheme` is ignored on first paint (`phase1.spec.mjs` L40–65). The storage key stays **`yok-theme`**, and the event stays **`yok-theme-change`**. The toggle is an icon button with accessible name **“Dark mode”** and `aria-pressed`.
- Other storage keys: `yok-lang` (`en` | `de`), `yok-marks`, `yok-coached`. They are always read and written inside try/catch.
- Keep every existing URL, download endpoint, element `id` used in `search-index.json` fragments, and `data-*` hook used by scripts or tests. A path changes only with a redirect, and none are planned.
- Keep the command palette's behaviour and ARIA as they are (`CommandAskBar.astro`, `layouts/command-palette.blade.php`, `ask-palette.ts`). Only `ask-palette.css` is restyled. Ignore the concept's `kw.js` palette.
- Navigation labels: **Work** → `/systems/`, **Toolbox** → `/workbench/`, **CV** → `/cv/`, **Contact** → `/cv/#contact`. The mobile drawer stays a `<dialog>` named “Navigation”, opened by the button “Open navigation”, with the `<noscript>` `details` fallback kept.
- One `h1` per page, at most one `.kw-btn--primary` per section, and at most one `.kw-mark` per page (except the home thesis).
- Content is visible without JavaScript. Every hidden-until-revealed state is scoped under `html.kw-js`.
- Any element whose DOM `src/lib/kw` rewrites (split words, thesis words, reveal classes on Livewire-rendered markup) is either outside Livewire components or wrapped in `wire:ignore`.
- German exists only on Home, Work and CV (`body[data-i18n]`, `data-de`, `data-de-title`), in the formal Sie form. New German strings are listed in each task's report for fluent review.
- Copy: sentence case, active voice. No invented facts: take every figure from `src/content/systems/*.mdx`, `src/data/profile.ts` or `src/data/portfolio-home.json`.
- Commits: plain-English Conventional Commits under the repo's Git identity, **without any attribution trailer or generator notice** (AGENTS.md). One commit per task, on branch `feat/marked-up-redesign`.
- Test policy: when a test pins old copy or old classes that the design deliberately replaces, update the assertion to the new copy or class, keeping the behaviour it checks (role, count, navigation, keyboard, overflow, ARIA). Never delete a behavioural check. Update the test **before** the markup, see it fail, then make it pass.

## Review focus

1. **Livewire morphing against JS-mutated DOM.** After a Livewire round trip (the race demo, Toolbox readings, the status gate), split headlines, reveal state and reader marks must survive. Pinned in Task 5 (`tall`: click the race twice, the headline still has `.kw-w` spans, and no console errors).
2. **No-JS and slow-JS readers.** With JavaScript disabled, every section, case file and thesis word is visible and readable. Pinned in Task 6 (`homepage.spec` `javaScriptEnabled: false`: the thesis text and case-file outcomes are visible).
3. **Reviewer mode never hijacks normal use.** With the highlighter off, selecting text and copying works as before, and Ctrl+K still opens the palette from inside inputs. With it on, selecting inside inputs, textareas or code editors creates no mark. Pinned in Task 3 (unit) and Task 4 (spec).
4. **CV print and export.** Exactly one A4 page per language, with no dock, progress bar, header, footer or reveal opacity in print. Pinned in Task 10 (`phase1` PDF test plus `npm run export:cv`).
5. **Narrow screens and RTL.** No horizontal overflow at 320 and 375px on every redesigned page (including sticky stacks, the journey and the brief dialog). The Arabic palette text and the RTL Vault preview keep logical alignment. Pinned in Tasks 4, 6, 8 and 9 (existing overflow assertions plus new 320px ones on Home and Work).

---

## File structure

| Path | Responsibility |
| --- | --- |
| `src/styles/theme.css` (rewrite) | Tokens: `--kw-*` and legacy aliases, light and dark. Tailwind `@theme` mapping. Base element styles. Font-family stacks. |
| `src/styles/kw/components.css` (new) | Layout primitives and every `kw-` component in DESIGN.md §7, ported from `kw.css` sections 3–22 and 25 |
| `src/styles/kw/motion.css` (new) | M1–M15 from `kw.css` section 24, plus reduced-motion and print rules |
| `src/styles/kw/fonts.css` (new) | Fontsource imports (Latin plus Arabic subsets) |
| `src/styles/tokens.css` | Astro Tailwind entry. Also imports `kw/fonts.css`, `kw/components.css` and `kw/motion.css` |
| `resources/css/workbench.css` | Laravel Tailwind entry. Same three imports, and drops `home-assembly.css` |
| `src/lib/kw/*.ts` (new) | Behaviour modules (Task 3) |
| `src/components/kw/*.astro` (new) | Header, Footer, PageHead, CaseFile, Screen, Brief, Evidence, Thesis, Journey, ProofStory |
| `resources/views/components/kw/*.blade.php` (new) | The same components for Blade |
| `public/screens/*.jpg` (new) | Real demo captures. Copied by `astro.config.mjs` and served by Laravel from `public/` |
| Deleted at the end | `home-assembly.css`, `navigation-motion.css`, `src/styles/workbench.css` (replaced by `kw` shells), `src/assets/fonts/archivo.woff2`, `space.woff2`, `@fontsource/plus-jakarta-sans` |

---

### Task 1: Tokens, fonts and the contrast gate

**Files:**
- Modify: `src/styles/theme.css`, `tests/contrast.test.mjs`, `package.json`, `DESIGN.md` §3 (dark mode paragraph), §7 Footer row and §8 M11, `resources/js/workbench.ts` L2–3
- Create: `src/styles/kw/fonts.css`

**Interfaces — produces:**
- Every `--kw-*` token in `docs/design/redesign/kw.css` `:root`, with the same names and values, plus `--kw-marker-tint` (light `#FFF4B8`, dark `#3A3210`).
- Legacy aliases with these exact hex values (light / dark):

| Legacy name | Light | Dark | Legacy name | Light | Dark |
| --- | --- | --- | --- | --- | --- |
| `--bg-canvas` | `#F6F7F9` | `#0F1217` | `--accent-primary` | `#12161F` | `#ECEFF4` |
| `--bg-surface` | `#FFFFFF` | `#161A21` | `--accent-hover` | `#2B3140` | `#FFFFFF` |
| `--bg-subtle` | `#EDEFF3` | `#0B0D11` | `--accent-tint` | `#FFF4B8` | `#3A3210` |
| `--border-hairline` | `#DDE1E8` | `#262C36` | `--status-ok` / `-tint` | `#0B7A55` / `#E3F4EC` | `#3DD69A` / `#0F2A21` |
| `--border-strong` | `#7C8496` | `#69728A` | `--status-warn` / `-tint` | `#9A4700` / `#FDF0E0` | `#F0A04B` / `#2D1E0B` |
| `--ink-primary` | `#12161F` | `#ECEFF4` | `--status-crit` / `-tint` | `#B42318` / `#FDECEA` | `#FF7B6E` / `#2F1412` |
| `--ink-secondary` | `#485062` | `#A9B1C1` | `--ink-muted` | `#626A7C` | `#8C95A7` |

- Font stacks: `--font-sans` and `--kw-font-body` = `'Atkinson Hyperlegible Next Variable'`/`'Atkinson Hyperlegible Next'`, system fallbacks. `--font-display` and `--kw-font-display` = `'Bricolage Grotesque Variable'`. `--font-mono` and `--kw-font-mono` = `'Geist Mono Variable'`. `--kw-font-arabic` = `'IBM Plex Sans Arabic'`. Use the exact family names that the installed Fontsource CSS declares, so check its `font-family` values.
- The light block selector is exactly `:root {` and the dark block is exactly `[data-theme='dark'] {`. Dark tokens apply only through `data-theme` (no media query), because of the theme constraint.

- [ ] **Step 1: Extend the contrast test.** Keep the existing assertions and add: `kw-ink`, `kw-ink-2` ≥ 7:1 on `kw-paper` and `kw-surface`; `kw-ink-3` ≥ 4.5:1 on `kw-surface`; `kw-control` ≥ 3:1 on `kw-paper` and `kw-surface`; `kw-marker-ink` ≥ 7:1 on `kw-marker`; each `kw-{pass,wait,fail,info}` ≥ 4.5:1 on its `-bg`. The same in dark.
- [ ] **Step 2:** Run `node --test tests/contrast.test.mjs`. Expected: FAIL (the `kw-*` tokens are missing).
- [ ] **Step 3:** Run `npm i @fontsource-variable/bricolage-grotesque@5.3.0 @fontsource/atkinson-hyperlegible-next@5.3.0 @fontsource-variable/geist-mono@5.3.0 @fontsource/ibm-plex-sans-arabic@5.3.0`. Write `src/styles/kw/fonts.css` importing the Latin weights 400, 600 and 700 (body), the variable display and mono faces, and Arabic 400 and 600. Rewrite the `theme.css` font declarations and the token blocks per the table. Keep the `@custom-variant dark`, the `@theme` colour aliases, `.skip-link`, `.status-badge`, `.error-card`, the `[data-loading]` 150ms delay, the 44px touch-target rule and reduced motion. Remove the Archivo and Space Grotesk `@font-face` and the print switch to Plus Jakarta Sans; print uses `--kw-font-body`. In `resources/js/workbench.ts`, replace the JetBrains Mono imports with `import '../../src/styles/kw/fonts.css'`.
- [ ] **Step 4:** Update DESIGN.md so it matches the theme constraint (default light, `yok-theme`, the “Dark mode” toggle lives in the header) and add `--kw-marker-tint` to §3.
- [ ] **Step 5:** Run `node --test tests/contrast.test.mjs && npm run build && npm test`. Expected: PASS, with no build errors.
- [ ] **Step 6:** Commit with `feat: adopt Marked Up tokens and self-hosted fonts`.

### Task 2: Component and motion stylesheets wired into both stacks

**Files:**
- Create: `src/styles/kw/components.css`, `src/styles/kw/motion.css`, `tests/kw-styles.test.mjs`
- Modify: `src/styles/tokens.css`, `resources/css/workbench.css`, `src/components/layout/BaseLayout.astro` (remove `navigation-motion.css`)

**Interfaces — produces:** every class in DESIGN.md §7 and the M1–M15 classes, with the names used in `docs/design/redesign/kw.css`. The token block (kw.css section 1), the Google Fonts `@import`, `.kw-header` and `.kw-footer` positioning stay **out**; Task 4 defines the shell styles. Hidden states use the prefix `.kw-js` (set on `<html>` by Task 3).

- [ ] **Step 1: Write `tests/kw-styles.test.mjs`.** Read both new files and assert: (a) no `#[0-9a-f]{3,8}\b` outside `url(` and SVG data URIs; (b) no `@import url(` and no `http`; (c) the selectors `.kw-btn--primary`, `.kw-card`, `.kw-casefile`, `.kw-screen`, `.kw-brief`, `.kw-thesis__w`, `.kw-story__step`, `.kw-journey__track`, `.kw-dock`, `.kw-notes`, `.kw-progress` and `::view-transition-new(root)` are present; (d) `motion.css` contains `prefers-reduced-motion: reduce`.
- [ ] **Step 2:** Run `node --test tests/kw-styles.test.mjs`. Expected: FAIL (the files are missing).
- [ ] **Step 3:** Port the CSS. Replace hard-coded `rgb(18 22 31 / x)` shadows with `color-mix(in srgb, var(--kw-ink) x%, transparent)`. Import into `tokens.css` and `resources/css/workbench.css` after `theme.css`. Add `@source` for `src/components/kw` and `resources/views/components` where Tailwind scanning needs it.
- [ ] **Step 4:** Run `node --test tests/kw-styles.test.mjs && npm run build`. Expected: PASS.
- [ ] **Step 5:** Commit with `feat: add the Marked Up component and motion styles`.

### Task 3: Behaviour modules (`src/lib/kw`)

**Files:**
- Create: `src/lib/kw/{index,i18n,motion,reviewer,brief,thesis,fit,pure}.ts` and `tests/kw-behaviour.test.mjs`
- Modify: `src/alpine.js`, `resources/js/workbench.ts`

**Interfaces — produces (exact):**
- `pure.ts`:
  - `parseLineRanges(spec: string): Set<number>` (`"17,21-26"` → {17,21…26}; ignores blanks and garbage)
  - `progressThrough(top: number, height: number, viewport: number): number` (clamped 0–1, as in kw.js `fill()`)
  - `fitFontSize(available: number, measuredAt100: number): number` (returns `100 * available / measuredAt100 * 0.995`, or 100 when measured ≤ 0)
  - `notesToText(marks: Mark[]): string`, where `Mark = { id: string; page: string; pageName: string; text: string; at: string }` and the header line is `My notes on Youssef Kharbout’s portfolio`
  - `shouldCaptureSelection(text: string, inEditable: boolean): boolean` (true only for 2–400 characters and not editable)
- `i18n.ts`: `applyLanguage(doc: Document): 'en' | 'de'` (de only when `body[data-i18n]` is present and `yok-lang` is `de`; swaps `data-de` and `data-de-label` and sets `data-en`) and `t(en: string, de: string): string`
- `motion.ts`: `initMotion(doc: Document): void`, which implements M2–M12 and M15 exactly as `kw.js`'s motion IIFE does. Splitting applies to `[data-split]` and to `main h1` unless the element is inside `[wire:id]` without `wire:ignore`.
- `reviewer.ts`: `initReviewer(doc: Document, opts: { email: string }): void` (the dock with Highlighter · Notes · CV ↓, notes dialog, marks under `yok-marks`)
- `brief.ts`: `initBrief(doc: Document): void`
- `thesis.ts`: `initThesis(doc: Document): void`
- `fit.ts`: `initFooterName(doc: Document): void`
- `index.ts`: `initKw(opts: { email: string }): void`. It adds `kw-js` to `<html>`, calls `applyLanguage` first, then the rest, and is idempotent (a second call doesn't double-bind).
- The email comes from `src/data/portfolio-home.json` `email`.

- [ ] **Step 1: Write `tests/kw-behaviour.test.mjs`** covering the `pure.ts` functions: `parseLineRanges('17,21-26')` has size 7 and includes 26; `parseLineRanges('x, ,5')` equals {5}; `progressThrough(800, 400, 1000)` is 0.0 for a top below 85%, and 1 for a top far above; `fitFontSize(1200, 600)` ≈ 199; `fitFontSize(1200, 0)` is 100; `notesToText` groups by `pageName` in insertion order with `• “text”` lines; `shouldCaptureSelection('a', false)` is false, `('valid text', true)` is false and `('valid text', false)` is true.
- [ ] **Step 2:** Run `node --test tests/kw-behaviour.test.mjs`. Expected: FAIL (the module is missing).
- [ ] **Step 3:** Implement the modules by porting from `docs/design/redesign/kw.js` (the motion IIFE and the upgrades IIFE). Skip header and footer injection, the theme and the palette. Use `initKw` in `src/alpine.js` (before `Alpine.start()`) and in `resources/js/workbench.ts` (after `Livewire.start()`). The page transition is CSS-only (`@view-transition`); the M2 title-morph click handler stays.
- [ ] **Step 4:** Run `node --test tests/kw-behaviour.test.mjs && npm run lint && npx astro check && npm run build`. Expected: PASS, with 0 lint warnings.
- [ ] **Step 5:** Commit with `feat: add Marked Up motion, reviewer and language behaviour`.

### Task 4: Shell (header, footer, palette look) on both stacks

**Files:**
- Create: `src/components/kw/Header.astro`, `src/components/kw/Footer.astro`, `resources/views/components/kw/header.blade.php`, `resources/views/components/kw/footer.blade.php`
- Modify: `BaseLayout.astro`, `resources/views/layouts/workbench.blade.php`, `src/styles/ask-palette.css`, `tests/workbench/phase1.spec.mjs`, `tests/workbench/homepage.spec.mjs` (nav parts only), `tests/tall/application.spec.mjs` (shell parts)
- Delete: `src/components/layout/TopNav.astro`, `src/components/layout/Footer.astro`, `resources/views/layouts/workbench-navigation.blade.php`

**Interfaces:**
- Consumes: Task 1 tokens, Task 2 `.kw-*` classes, and Task 3 `initKw`.
- Produces: `Header` props `{ current?: 'work' | 'toolbox' | 'cv' | 'home'; translated?: boolean }` (Blade: `<x-kw.header :current="…" :translated="…"/>`). `Footer` takes no props. Both shells render byte-equivalent markup:
  - skip link
  - header with the brand (`YK` mark plus “Kharbout Works”) and `nav[aria-label="Primary navigation"]` linking Work, Toolbox and CV, with `aria-current="page"` on the current one
  - search button (`data-ask-open`, name “Open command search”, visible “Search”, `kbd[data-search-key]` Ctrl K, `aria-keyshortcuts="Control+K Meta+K"`)
  - `.kw-lang` only when translated
  - the theme icon button (“Dark mode”, `aria-pressed`, `data-theme-toggle`)
  - the “Contact” link to `/cv/#contact` (`kw-btn--secondary kw-btn--sm`)
  - the “Open navigation” button and the `<dialog id="mobile-nav">` named “Navigation”
  - the `<noscript>` fallback
  - the footer from `kw.js`'s template, plus an MIT licence link, “Back to top” to `#page-top`, and `p.kw-footer__name`
- The Laravel `<html>` keeps `data-primary-stack="tall"` and the theme script with the `yok-theme` key. `<body id="page-top">` and the `kw-curtain` class are on both.

- [ ] **Step 1:** Update the specs. `phase1`'s nav tests expect the links Work, Toolbox and CV plus Contact in the drawer, and no-JS `details` “Navigation” containing Work, Toolbox and CV. Theme tests stay unchanged. The `homepage` nav label checks are updated. The `tall` shell check keeps `[data-primary-stack="tall"]` and adds `getByRole('link', {name:'Toolbox'})`. Add a reviewer-mode test in `phase1` (new `test('reviewer mode marks text only when switched on')`):
  - Selecting lead text with the highlighter off creates no `.kw-mark--reader`.
  - With it on, the same selection creates one mark, and the Notes count reads 1.
  - Selecting inside the CV Employer textbox creates no mark.
  - Ctrl+K from that textbox still opens the dialog “Search Kharbout Works”.
  - The mark survives a reload, and Notes → “Clear all marks” removes it.
- [ ] **Step 2:** Run `npm run build && npx playwright test --config playwright.workbench.config.mjs tests/workbench/phase1.spec.mjs`. Expected: FAIL on the nav labels.
- [ ] **Step 3:** Build the shells. Restyle `ask-palette.css` to tokens: radius `lg`, `shadow-2`, the selected option `background: var(--kw-sunken); box-shadow: inset 4px 0 0 var(--kw-marker)`, and no hex. Match the 860px compact breakpoint the specs use (the menu shows at 781px).
- [ ] **Step 4:** Run `npm run build && npx playwright test --config playwright.workbench.config.mjs tests/workbench/phase1.spec.mjs tests/workbench/ask.spec.mjs && npm run test:tall && python scripts/audit-public.py`. Expected: PASS.
- [ ] **Step 5:** Commit with `feat: give every page the Marked Up header and footer`.

### Task 5: Home on Laravel (Livewire)

**Files:**
- Modify: `app/Livewire/Home.php`, `resources/views/livewire/home.blade.php`, `tests/Feature/` (new `HomeTest.php`), `tests/tall/application.spec.mjs`
- Delete: `resources/views/livewire/home-instrument.blade.php`; the `systemExplorer` Alpine data in `workbench.ts`
- Create: the Blade components `case-file`, `screen`, `brief`, `thesis`, `journey`, `proof-story` in `resources/views/components/kw/`; `public/screens/{kpi-cockpit,leave-engine,service-desk,funding-flow,attendance,estate}.jpg` (copied from `docs/design/redesign/media/`); and the `astro.config.mjs` copy list entry for `screens/`

**Interfaces:**
- `Home` keeps `#[Layout('layouts.workbench')]`.
- New Livewire state: `public int $raceVersion = 1; public array $raceResults = [];` and `public function approve(string $lane): void` (lane `a` | `b`, otherwise abort 422). The first approval sets the result `['status' => 200, 'text' => '200 OK · approved, version 2 · 1 audit event']` and the version to 2; any later approval sets `['status' => 409, 'text' => '409 Conflict · stale_version · state approved']`. `public function resetRace(): void`.
- The view follows `docs/design/redesign/index.html` section by section, with `body[data-i18n]`, `data-de` strings copied from the concept, and the PHP source lines read from `kit/modules/approval-api/app/ApproveRequest.php` L13–80 at render time (`file()`), escaped and wrapped as `.kw-code__line[data-line]`. The hero h1 and thesis sit outside the Livewire root, or inside `wire:ignore`.

- [ ] **Step 1: Write `tests/Feature/HomeTest.php`.** GET `/` shows “I build the Laravel systems”, “The 60-second version”, “Replaced spreadsheets, email and verbal handoffs for nearly 20 people across five teams.” and `data-line="49"`. `Livewire::test(Home::class)->call('approve','a')->assertSee('200 OK')->call('approve','b')->assertSee('409 Conflict')`. `call('approve','x')` gives a 422 status.
- [ ] **Step 2:** In the tall spec, replace the system-tab checks with: open the brief (dialog “Youssef Kharbout, Laravel and Livewire developer”), Escape closes it; click “Approve v1” for Reviewer A and then B, each causing a POST `/update`; see “409 Conflict”; the `h1` still contains `.kw-w` after both round trips; there are no console errors.
- [ ] **Step 3:** Run `composer test && npm run test:tall`. Expected: FAIL.
- [ ] **Step 4:** Implement.
- [ ] **Step 5:** Run `npm run build && composer test && npm run test:tall`. Expected: PASS.
- [ ] **Step 6:** Commit with `feat: rebuild the Laravel home page as the Marked Up story`.

### Task 6: Home on Astro (static build)

**Files:**
- Modify: `src/pages/index.astro`, `tests/workbench/homepage.spec.mjs`
- Create: the Astro components matching Task 5's Blade components in `src/components/kw/` (`CaseFile`, `Screen`, `Brief`, `Thesis`, `Journey`, `ProofStory`, `PageHead`, `Evidence`)
- Delete: `src/components/home/SystemExplorer.astro`, `SystemArtifact.astro` (once unused)

**Interfaces:** the same markup as Task 5. The race demo is the Alpine `x-data` component `homeRace`, registered in `src/alpine.js` with the same strings as `Home::approve`.

- [ ] **Step 1:** Rewrite the `homepage.spec` assertions for the new home:
  - the `h1` text
  - the brief opens and closes
  - the race shows 200 then 409
  - `#work` exists
  - three `.kw-casefile` items, each with a `.kw-outcome`
  - `.kw-thesis__key` count 2
  - the journey has 5 stops
  - the footer name is visible
  - no overflow at 320 and 375
  - no-JS: thesis text and outcomes are visible

  Keep the Workbench-preview tests that the cross-browser config greps by moving them to the Toolbox spec in Task 8, and update `playwright.cross-browser.config.mjs`'s grep if the title changes.
- [ ] **Step 2:** Run `npm run build && npx playwright test --config playwright.workbench.config.mjs tests/workbench/homepage.spec.mjs`. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the same command plus `ask.spec.mjs` (search index fragments) and `python scripts/audit-public.py`. Expected: PASS.
- [ ] **Step 5:** Commit with `feat: rebuild the static home page as the Marked Up story`.

### Task 7: Work index and case studies

**Files:** `src/pages/systems/index.astro`, `src/pages/systems/[slug].astro`, `src/components/ui/FlagshipCaseStudy.astro`, `SystemSandboxes.astro`, `SectionRail.astro`, `src/components/demos/hr-demos.css`, `src/styles/sys01.css`, the scoped styles of `KpiCockpitDemo` and `FundingFlowDemo`, `tests/workbench/case-studies.spec.mjs` and `sys01`/`sys02`/`sys03.spec.mjs`

**Interfaces:** consumes the Task 6 components.
- **Work** follows `docs/design/redesign/work.html`, with `body[data-i18n]` and German.
- **Case studies** follow `case-study.html`: the pinned header with the sheet body (M5), the contents aside, an **Outcomes** section built from the mdx `realWorldScale` and `designed`/`built`/`decisions` data (no invented metrics), reading time, and a `Screen` per study.
- Keep the ids `#sandboxes`, `#scope`, `#decisions`, `#technical-reference`, `#leave-engine`, `#attendance-amend`, `#kpi-cockpit`, `#funding-flow`, `#service-desk`, `#estate-overview` and every demo `data-*` hook.
- The SYS-01 legacy branch is rebuilt in the same layout.

- [ ] **Step 1:** Update the spec copy and class assertions (`a.table-link`, `.side-case-heading` and similar) to the new markup. Keep the counts, `inert` rail behaviour, diagram theme swap and demo interactions. Add an `#outcomes` heading on 02 and 03, and no overflow at 320.
- [ ] **Step 2:** Run the specs. Expected: FAIL.
- [ ] **Step 3:** Implement. Demo stylesheets keep their selectors and switch to `--kw-*` look-alikes only where they hard-code shadows or radii.
- [ ] **Step 4:** Run `npm run build && npx playwright test --config playwright.workbench.config.mjs tests/workbench/case-studies.spec.mjs tests/workbench/sys01.spec.mjs tests/workbench/sys02.spec.mjs tests/workbench/sys03.spec.mjs`. Expected: PASS.
- [ ] **Step 5:** Commit with `feat: present the work and case studies as Marked Up case files`.

### Task 8: Toolbox hub on both stacks

**Files:** `app/Livewire/Workbench.php` (data unchanged), `resources/views/livewire/workbench.blade.php`, `src/pages/workbench.astro`, `src/components/demos/FeaturedWorkflows.tsx` (replace the arbitrary hex utilities with token utilities), `tests/Feature/WorkbenchTest.php`, `tests/tall/application.spec.mjs` (Workbench part), the preview tests carried over from Task 6

**Interfaces:** follows `docs/design/redesign/toolbox.html`: six groups in DESIGN order, with real counts (20 kits, 5 tools plus the installer, 5 templates plus 2 tools, 11 blueprints, 123 skill guides, 2 scenarios, 4 Lab prototypes) and the evidence legend. The live readings stay as a section titled “Try a live reading”, keeping the button “Site average”, the values 67.8% / 59.6% and the `wire:click` handlers unchanged. The page title becomes “Toolbox”.

- [ ] **Step 1:** Update the assertions (heading “Toolbox”, group count 6). Keep every reading assertion.
- [ ] **Step 2:** Run `composer test && npm run test:tall` plus the moved preview test. Expected: FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run the same commands plus `npm run build`. Expected: PASS.
- [ ] **Step 5:** Commit with `feat: turn the workbench into the Marked Up toolbox`.

### Task 9: Catalogue and detail pages (T3, T4)

**Files:**
- `src/pages/vault/index.astro`, `vault/source/[slug]/[stack].astro`, `vault/recipes/approval-workflow/index.astro`
- `src/pages/claude-code-skills/index.astro`, `[slug].astro`
- `src/pages/ai-kit/index.astro`, `ai-kit/prompt-evidence/index.astro`
- `src/pages/templates/index.astro`, `src/pages/lab/index.astro`
- `src/styles/resource-workspaces.css` (restyle or replace), `CodeTabs.astro`, `PreviewFrame.astro`, `ResourceIndex.astro`, `PromptCompiler.astro`, `ExportBar.astro`, `StatusBadge.astro`, `WorkbenchPicker.astro`
- Specs: `vault-*.spec.mjs`, `claude-skills*.spec.mjs`, `ai-kit.spec.mjs`, `templates.spec.mjs`, `lab.spec.mjs`, `operations-library.spec.mjs`

**Interfaces:** each page follows its concept (`vault.html`, `vault-kit.html`, `skills.html`, `skill.html`, `ai-kit.html`, `templates.html`, `lab.html`) using `.kw-filterbar`, `.kw-results`, `.kw-cards`, evidence tags and `.kw-empty`. Keep every existing filter engine, `id`, nav label and `aria-current` the specs assert unless a step below says otherwise. Evidence tags must be honest: use the data (`isStarterPlaceholder` → Planned, a skill's `exampleRun` → Tested, demos → Synthetic).

- [ ] **Step 1:** Update only the copy and class assertions that the new markup replaces. List each changed assertion in the task report.
- [ ] **Step 2:** Run the specs. Expected: FAIL where updated.
- [ ] **Step 3:** Implement, page by page.
- [ ] **Step 4:** Run `npm run build` plus all specs listed above, plus `ask.spec.mjs`, `claude-skill-downloads.spec.mjs` and `audit-public.py`. Expected: PASS.
- [ ] **Step 5:** Commit with `feat: give the catalogues and detail pages the Marked Up layout`.

### Task 10: Workspaces and the CV (T5, T6)

**Files:**
- `src/components/layout/DeveloperPage.astro`, `src/pages/developer/*.astro`, `src/styles/developer.css` (replace with T5 classes)
- The 7 `src/components/tools/*.css` (token-only already; check spacing and radius)
- `src/pages/ai-kit/prompt-builder/[...path].astro`, `src/styles/prompt-builder.css`
- `src/pages/scenarios/[scenario].astro`, `src/styles/operations-scenarios.css`
- `templates/kpi-report-check.astro`, `templates/workflow-tester.astro`
- `resources/views/livewire/status-gate-preview.blade.php` (drop `bg-black/50` and the arbitrary variants in favour of tokens)
- `src/pages/vault/preview/[slug].astro` (fonts from `kw/fonts.css`)
- `src/pages/cv.astro`, `src/styles/print-cv.css`, `public/cv-*.pdf` (regenerated)
- Specs: `developer-tools`, `csv-test-packs`, `workflow-regression`, `stack-parity`, `kpi-report-check`, `vault-installs`, `operations-scenarios`, `prompt-builder*`, `phase1` (CV parts), `tests/Feature/StatusGatePreviewTest.php`, the tall status-gate part

**Interfaces:**
- Workspaces follow `developer-tool.html` (compact head, toolbar, panes, statusbar). `DeveloperPage` keeps the back link “Developer tools”, nav “Open a developer tool” (5 links) and every tool heading.
- The CV follows `cv.html`, with `body[data-i18n]`. The existing buttons “English / International” and “Deutsch / DACH”, “Print / Save PDF”, the Employer textbox, `.cv-sheet[lang]` and the `CV ·` title prefix stay exact, because `export-public-cv.mjs` depends on them.
- The site language `de` presses “Deutsch / DACH” on load.
- Print hides `.kw-dock`, `.kw-progress`, `.kw-notes` and the header and footer, and forces reveal opacity to 1.

- [ ] **Step 1:** Update the assertions (copy and classes only), and add a check that print on `/cv/` gives exactly one page in both languages with no `.kw-dock` text.
- [ ] **Step 2:** Run the specs. Expected: FAIL where updated.
- [ ] **Step 3:** Implement. Then run `npm run build && npm run export:cv && npm run build:resources` to refresh the PDFs.
- [ ] **Step 4:** Run the listed specs, `composer test`, `npm run test:tall` and `audit-public.py`. Expected: PASS.
- [ ] **Step 5:** Commit with `feat: give tools, scenarios and the CV the Marked Up workspace layout`.

### Task 11: Remove the old system and document the change

**Files:**
- Delete: `src/styles/home-assembly.css`, `navigation-motion.css`, `src/styles/workbench.css` (after moving any still-used selector), `src/assets/fonts/archivo.woff2`, `space.woff2`, `src/assets/home/endpoint-assembly.webp` (if unused); uninstall `@fontsource/plus-jakarta-sans` and `@fontsource/jetbrains-mono` if unused
- Modify: `README.md` (fonts, design system pointer), `docs/adr/0009-marked-up-design-system.md` (new: problem, options, consequences), `docs/design/redesign/README.md` (rollout section → done), `docs/design/redesign/capture-screens.mjs` (re-capture from the new demos into `public/screens/`)

- [ ] **Step 1:** Run `grep -rn "ha-\|--assembly-\|Space Grotesk\|Archivo\|plus-jakarta" src resources tests` and expect no hits outside deleted files. Fix any remaining use.
- [ ] **Step 2:** Re-capture the screens. Run `npm run build` and `npx astro preview`, then the capture script.
- [ ] **Step 3:** Run the full gate:
  - `npm run lint`
  - `npm run format:check`
  - `npm test`
  - `npx astro check`
  - `npm run build`
  - `composer test`
  - `python scripts/audit-public.py`
  - `npm run test:tall`
  - `npm run test:workbench`
  - `npm run test:smoke:browsers`

  Expected: everything passes.
- [ ] **Step 4:** Commit with `refactor: retire the previous design system`.
