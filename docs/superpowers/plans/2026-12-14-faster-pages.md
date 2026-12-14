# Faster Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every page open and change as fast as the hosting allows, with before and after numbers.

**Architecture:** Caddy answers static files from `dist/` itself, so Laravel only runs the two Livewire pages and is cached at build time. Assets are precompressed and trimmed, and Speculation Rules prerender the next page while load-time motion waits for the page to be shown.

**Tech Stack:** Laravel 13, Livewire 4, Alpine 3, Tailwind 4, Astro 7, Vite 8, FrankenPHP/Caddy, Playwright, PHPUnit, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-14-faster-pages-design.md`

## Global Constraints

- Branch `perf/faster-pages`, cut from `main`. Conventional Commits in plain English, Youssef's Git identity, no attribution trailers.
- No visual or copy change. Only `--kw-*` tokens and `kw-` components; read DESIGN.md before Task 5 and Task 6 and finish them with its section 11 checklist.
- No `config:cache` in the image. No `wire:navigate`.
- Static pages keep `Cache-Control: public, no-cache`; fingerprinted files keep `public, max-age=31536000, immutable`.
- Motion is verified with Playwright, never the hidden Browser pane.
- Docker is not running on this machine: Caddyfile and Dockerfile changes are checked by a config test here and must be run in the image (Docker or a Vercel preview) before merge.

## Review Focus

- A reader opens a prerendered page minutes after hovering: the headline rise and the home title card must start when the page is shown, not before.
- A browser without Speculation Rules (Firefox, Safari): pages must behave exactly as today.
- A request for `/developer/private.txt`, `/developer/.local.json` or `/private.json` through Caddy: 404, as the controller answers.
- A client that sends no `Accept-Encoding`: it must get the plain file, not a `.br` copy.
- Reduced motion with prerender: content shows in its final state at once.

---

### Task 1: Baseline measurement

**Files:**
- Create: `scripts/measure-speed.mjs`, `docs/speed-2026-12-14.md`

**Interfaces:**
- Produces: `node scripts/measure-speed.mjs <baseURL> [label]` prints a Markdown table (columns: page, TTFB ms, FCP ms, LCP ms, requests, transferred KB) for `/`, `/proof/`, `/systems/`, plus one row "hover then click `/` → `/proof/`" with click-to-FCP ms. Median of 5 cold-cache runs each.

- [ ] Write the script with `@playwright/test`'s `chromium`, reading `PerformanceNavigationTiming`, the `paint` and `largest-contentful-paint` entries and `transferSize` of every resource entry.
- [ ] Run `npm run build`, serve with `php artisan serve --port=4350`, run the script, paste the table under "Before" in `docs/speed-2026-12-14.md`.
- [ ] Commit: `docs: record how fast pages load before the speed work`.

### Task 2: Precompress built files

**Files:**
- Create: `scripts/precompress.mjs`, `tests/precompress.test.mjs`
- Modify: `package.json` (`build` becomes `npm run build:resources && npm run build:tall && node scripts/precompress.mjs`)

**Interfaces:**
- Produces: `precompress(dir: string): Promise<{files: number, saved: number}>`, exported; CLI with no arguments compresses `dist` and `public/build`. Extensions: `html css js mjs json svg md wasm`. Skips files under 1024 bytes and existing `.br`/`.gz`. Brotli quality 11, gzip level 9.

- [ ] Test (node:test, temp folder): a 4 KB `.css` gains `.br` and `.gz` that decompress to the original; a 200-byte `.js` and a `.png` gain neither; a second run writes nothing new.
- [ ] Run `node --test tests/precompress.test.mjs`: fails, module missing.
- [ ] Implement; run again: passes.
- [ ] Commit: `build: write Brotli and gzip copies of built text files`.

### Task 3: Caddy serves static files

**Files:**
- Modify: `Caddyfile`, `Dockerfile.vercel`
- Create: `tests/caddyfile.test.mjs`
- Modify: `app/Http/Controllers/ShowcaseController.php` (make `ROOTS` and `TYPES` public constants, nothing else)

**Interfaces:**
- Produces: a `@showcase` matcher and `handle` block ahead of `php_server`.

- [ ] Test (node:test, reads `Caddyfile` and the controller source as text): every root in `ShowcaseController::ROOTS` appears in the `@showcase` path list; every key of `TYPES` appears in the extension matcher; the file names `precompressed br gzip`, `immutable`, `no-cache`, the vault sandbox policy string, and `Content-Disposition` for `*.zip` and `/claude-code-skills/download/*`.
- [ ] Run it: fails.
- [ ] Caddyfile, inside the site block and before `php_server`:
  - `@showcase`: `path` = each root as `/root` and `/root/*` (`/search-index.json` alone), `not path */.*`, and `file { root /app/dist; try_files {path} {path}/index.html }`.
  - `handle @showcase`: `root * /app/dist`, `rewrite * {file_match.relative}`, a `@published path` matcher of `*.ext` for each key of `TYPES` with every other file answered `404`, `header Cache-Control "public, no-cache"`, `header /_astro/* Cache-Control "public, max-age=31536000, immutable"`, `header @download Content-Disposition attachment`, then `file_server { precompressed br gzip }`.
  - `@build path /build/*` → `Cache-Control "public, max-age=31536000, immutable"`; `@media path *.webp *.jpg *.png *.svg *.pdf` under `public/` → `public, max-age=86400, stale-while-revalidate=604800`.
  - `php_server` gains `file_server { precompressed br gzip }` behaviour for `public/` through a `handle` with `file_server` before it for existing files.
- [ ] Dockerfile: after `RUN npm run build`, `RUN php artisan route:cache && php artisan view:cache && php artisan event:cache`; in `base`, write `$PHP_INI_DIR/conf.d/zz-speed.ini` with `opcache.enable=1`, `opcache.validate_timestamps=0`, `opcache.memory_consumption=192`, `opcache.interned_strings_buffer=16`, `opcache.max_accelerated_files=20000`, `realpath_cache_size=4096K`, `realpath_cache_ttl=600`. Copy `bootstrap/cache` into the runtime stage (it already is, through `bootstrap`).
- [ ] Run `node --test tests/caddyfile.test.mjs` and `composer test`: pass.
- [ ] If Docker is running: `docker build -f Dockerfile.vercel -t kw-speed .`, run it with a throwaway `APP_KEY`, and check with `curl -I`: `/proof/` 200 `no-cache` and `content-encoding: br`; `/_astro/<file>` `immutable`; `/developer/private.txt` 404; `/` 200 from Laravel. If Docker is not running, record that this check is owed on the Vercel preview.
- [ ] Commit: `perf: let Caddy answer static pages and assets without starting Laravel`.

### Task 4: Preload fonts

**Files:**
- Modify: `resources/views/layouts/workbench.blade.php`, `src/components/layout/BaseLayout.astro`
- Test: `tests/home-static.test.mjs` (Astro output), `tests/Tall/application.spec.mjs` (Livewire page)

- [ ] Tests: a built Astro page and `/` each carry exactly two `<link rel="preload" as="font" type="font/woff2" crossorigin>` whose `href` ends in the fingerprinted `bricolage-grotesque-latin-wdth-normal` and `atkinson-hyperlegible-next-latin-400-normal` files, and each `href` answers 200.
- [ ] Astro: import the two `.woff2` files with `?url` in `BaseLayout.astro`. Blade: `Vite::asset()` for the same two files, listed as extra inputs in `vite.config.js`.
- [ ] Run both tests: pass. Commit: `perf: preload the two fonts every first screen uses`.

### Task 5: Split the home film out of the shared bundles

**Files:**
- Modify: `resources/css/workbench.css`, `resources/js/workbench.ts`, `vite.config.js`, `resources/views/livewire/home.blade.php`, `src/lib/kw/index.ts`
- Create: `resources/css/home.css`, `resources/js/home.ts`

**Interfaces:**
- Produces: Vite inputs `resources/js/workbench.ts` (shell, motion, palette, Livewire) and `resources/js/home.ts` (imports `home.css`, `film.css`, `scenes.css`; calls `initHome`, `initFilm`, `initThesis`). `initKw` keeps starting only what is on the page.

- [ ] Before: note `workbench-*.css` and `workbench-*.js` sizes from `public/build/manifest.json`.
- [ ] Move the three stylesheets and the three initialisers to the home entry; `home.blade.php` pushes `@vite('resources/js/home.ts', 'build')` into a `@stack('head')` added to the layout. Check with a grep that no selector from the moved files is used in `workbench.blade.php`, the header, footer or `/workbench`.
- [ ] Run `npm run build:tall`, `composer test`, `npm run test:tall`; compare `/` and `/workbench` screenshots at 1440 and 390 before and after with Playwright: identical.
- [ ] Commit: `perf: load the home film's styles and script only on the home page`.

### Task 6: Prerender the next page

**Files:**
- Modify: both layouts (speculation rules and the head script), `src/styles/kw/motion.css`, `resources/js/workbench.ts`, `resources/js/home.ts`, the `<script>` in `BaseLayout.astro`, `DESIGN.md` (M1 row and the kw.css copy under `docs/design/redesign/`)
- Create: `src/lib/kw/shown.ts`, `tests/workbench/prerender.spec.mjs`
- Test: `tests/kw-behaviour.test.mjs`

**Interfaces:**
- Produces: `whenShown(run: () => void): void` in `src/lib/kw/shown.ts`: calls `run` at once unless `document.prerendering`, else once on `prerenderingchange`, and removes `data-kw-wait` from `<html>` first.
- Head script (inline, both layouts, before any stylesheet): `if (document.prerendering) document.documentElement.dataset.kwWait = ''`.
- CSS: `html[data-kw-wait] *, html[data-kw-wait] *::before, html[data-kw-wait] *::after { animation-play-state: paused !important; }`.
- Rules: `"prerender"` with the existing `where`, plus `not` `/developer/*`, `/lab/*`, `/vault/preview/*`; keep a `"prefetch"` rule for those.

- [ ] Unit test: `whenShown` runs at once when `prerendering` is false; when true it waits, then runs exactly once on the event and clears the attribute.
- [ ] Browser test (Chromium): on `/`, hover the Proof link, wait until `performance.getEntriesByType('navigation')` on the new page reports `activationStart > 0` after the click; assert the `h1` words' `kw-rise` animation `currentTime` is under 200 ms just after activation; assert the same on `/proof/` → `/`for the title card. In Firefox the click still lands on `/proof/`.
- [ ] Implement; wrap `Livewire.start()`, `initKw` and the Astro Alpine start in `whenShown`.
- [ ] DESIGN.md M1: replace "Prefetch only, never prerender…" with the prerender rule and the `data-kw-wait` hold. Run the section 11 checklist.
- [ ] Run `npm test`, `npm run test:workbench`, `npm run test:tall`, `npm run test:smoke:browsers`.
- [ ] Commit: `perf: render the next page on hover and hold its motion until it is shown`.

### Task 7: After numbers

- [ ] Rebuild, rerun `scripts/measure-speed.mjs`, add "After" to `docs/speed-2026-12-14.md` with the difference per row. `php artisan serve` does not use Caddy, so note which gains only appear in the image.
- [ ] Add ADR `docs/adr/0011-serve-static-files-from-caddy.md` (problem, options, consequences) and a CHANGELOG entry.
- [ ] Commit: `docs: record the speed gains and the decision to serve static files from Caddy`.

### Task 8: FrankenPHP worker mode (only once the image can be run)

- [ ] Add `laravel/octane`, start the server with `php artisan octane:frankenphp --caddyfile=/etc/frankenphp/Caddyfile`, run the Livewire browser tests against the container, and compare TTFB of `/` with Task 7. Ship only if the tests pass in the container.
