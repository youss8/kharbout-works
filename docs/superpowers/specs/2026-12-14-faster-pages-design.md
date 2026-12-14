# Faster pages: design

**Date:** 14 December 2026. **Approved by Youssef in conversation ("Yes, build it").**

## Intent

Youssef wants every page to open and change as fast as the hosting allows, built the way a professional TALL engineer would: measured, tested, and without changing what the site looks like.

## What is slow today

- `/` and `/workbench` are Livewire. The other 242 pages are static Astro files in `dist/`.
- Caddy only exposes `public/`, so every file under `dist/` (pages, CSS, JS, fonts, images) is answered by Laravel through `ShowcaseController`. One page view boots PHP 5 to 10 times.
- The image has no route or view cache and runs OPcache on its defaults. Laravel boots from nothing on each request.
- Each page waits for about 160 KB of CSS. The Livewire pages also load a 325 KB script. No font is preloaded. Nothing is compressed ahead of time, and Caddy cannot produce Brotli by itself.
- Links are prefetched on hover, but the page is still parsed and rendered after the click.
- Files in `public/` (portrait, screens, icons, CVs) carry no `Cache-Control`.

## Goals

- A static file never starts PHP in production.
- Laravel does its boot work once, not per request.
- The first paint waits for less: preloaded fonts, smaller blocking CSS and JS, Brotli.
- A click on a hovered link shows a page that is already rendered.
- Before and after numbers, recorded in this repo.

## Non-goals

- No visual change, no copy change, no new component.
- No change of host or of the two-stack structure.
- No `wire:navigate`: it works only between Livewire pages, and there are two.

## Anti-goals

- An animation that plays on a prerendered page before the reader sees it.
- A stale page after a deploy (the fault fixed in `fix/stale-static-pages`).
- A file reachable through Caddy that `ShowcaseController` refuses today.
- A baked-in `APP_KEY`: `config:cache` at build time would freeze runtime secrets, so it is not used.

## Approaches

1. **Fix the delivery path and keep the multi-page site (picked).** Caddy serves `dist/`, Laravel is cached and kept warm, assets are trimmed and precompressed, the next page is prerendered. Each part is independent and measurable, and the URLs, both stacks and the view-transition wipe stay as they are.
2. Turn the site into a single-page app with `wire:navigate` or Astro's client router. Rejected: the two stacks cannot share one router, and prerender gives the same instant swap.
3. Move the static pages to a separate static host or CDN. Rejected: ADR 0009 keeps one origin so Livewire and the tools share it.

## Design

1. **Caddy serves `dist/`.** A matcher for the published roots (the list in `ShowcaseController::ROOTS`) and published file types tries `{path}` then `{path}/index.html` under `/app/dist` and answers with `file_server`, using precompressed `br` and `gzip` copies. Headers match the controller: fingerprinted `/_astro/*` gets `public, max-age=31536000, immutable` and `Access-Control-Allow-Origin: *`; everything else gets `public, no-cache`; `/vault/preview/*` keeps its sandbox policy; `.zip` and `/claude-code-skills/download/*` are attachments. Dotfiles and unlisted types fall through to Laravel, which answers 404. The controller stays for `php artisan serve` and the tests.
2. **Precompression.** `scripts/precompress.mjs` writes `.br` and `.gz` beside every text file over 1 KB in `dist/` and `public/build/`. It runs at the end of `npm run build`.
3. **Warm Laravel.** The image runs `route:cache`, `view:cache` and `event:cache`, and ships `opcache.validate_timestamps=0`, a larger OPcache and interned-strings buffer. FrankenPHP worker mode is a separate, last step, shipped only after the image has been run (locally in Docker or on a Vercel preview).
4. **Lighter first paint.** Both layouts preload the two fonts used above the fold (Bricolage Grotesque latin, Atkinson Hyperlegible Next latin 400). `/build/*` gets `immutable` caching. The home film's styles and script leave the shared Livewire bundle and load only on `/`. Page-only CSS leaves the shared Astro stylesheet where the measurement shows it pays.
5. **Prerender on hover.** Speculation Rules change from `prefetch` to `prerender` at `moderate` eagerness, for the same links, minus the heavy tool pages. While `document.prerendering` is true, an inline head script sets `data-kw-wait` on `<html>`; CSS pauses every animation under it, and `initKw`, Alpine and Livewire start on `prerenderingchange`. DESIGN.md section 8 (M1) is updated in the same change.
6. **`public/` lifetimes.** Images, icons and PDFs get `public, max-age=86400, stale-while-revalidate=604800`.

## Measuring

`scripts/measure-speed.mjs` drives Chromium through Playwright against a running site: for `/`, `/proof/`, `/systems/` and one click from `/` to `/proof/`, it records TTFB, first contentful paint, largest contentful paint, transferred bytes, request count and click-to-paint time. Results go in `docs/speed-2026-12-14.md`, before and after.

## Left to the builder

Exact Caddy matcher syntax, the OPcache figures, and which page-only CSS is worth splitting.
