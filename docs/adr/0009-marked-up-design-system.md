# Adopt the Marked Up design system

**Status.** Accepted on 1 December 2026. It replaces the Cobalt parts catalogue (the “assembly” home page, Archivo, Space Grotesk and JetBrains Mono). The rules live in [DESIGN.md](../../DESIGN.md), and the [reference concept](../design/redesign/README.md) is their clickable implementation.

## Problem

The site's main readers are recruiters, who need to know in about 90 seconds who Youssef is, what he built and how to reach him. The earlier design spoke to engineers first. It had a flat list of sections, about fifteen page-specific stylesheets, three display and interface typefaces and a home page built like an instrument panel. Every new page added another stylesheet, and the Laravel and Astro pages drifted apart because each stack carried its own header, footer and tokens.

## Options considered

- **Restyle the existing pages in place.** This is the cheapest option, but it keeps the page-specific stylesheets and the two drifting shells, so the inconsistency would come back with the next page.
- **Adopt a component library or a hosted theme.** This is quick to start, but it brings its own look and a third-party font or script request, and it doesn't fit Blade, Astro and React at once.
- **Write one small design system and migrate page by page (chosen).** One set of `--kw-*` tokens, six page templates, shared components in plain CSS, and a signature (the highlighter mark) that the reader can also use in reviewer mode.

## Decision

- **Tokens.** `src/styles/theme.css` defines the `--kw-*` tokens for light and dark themes and maps them into Tailwind v4 `@theme`. The earlier names (`--bg-canvas`, `--ink-primary`, `--accent-primary` and so on) stay as aliases with Marked Up values. That made the rollout parallel-safe: each page could move to `--kw-*` on its own branch while untouched components and demos still read correct colours, and no step had to change every file at once.
- **One stylesheet layer for both stacks.** `src/styles/kw/components.css`, `shell.css` and `motion.css` load on the Astro pages through `src/styles/tokens.css` and on the Laravel pages through `resources/css/workbench.css`. Rules that only one family of pages needs live in `src/styles/kw/pages/` (vault, catalogue, workspace and case study), named after the family. `tests/kw-styles.test.mjs` rejects raw hex colours and external requests in all of them.
- **Two-stack shell parity.** The Blade components in `resources/views/components/kw/` and the Astro components in `src/components/kw/` render the same header, footer, brief and case-file markup from shared data (`src/data/navigation.json`, `src/data/portfolio-home.json`). The TALL suite compares the header and footer that Laravel renders for `/workbench/` with the ones Astro renders for `/templates/`, and fails on any difference. Scripts that rewrite markup skip Livewire-owned nodes, and Livewire leaves the animated parts alone (`wire:ignore`).
- **Page transitions.** Both layouts declare `@view-transition { navigation: auto; }` in an inline `<style>` in the head. In an external stylesheet the rule can still be loading when the arriving page resolves its transition, and Chromium then skips the highlighter wipe. `kw/motion.css` keeps the same rule as a fallback.
- **Self-hosted fonts.** Bricolage Grotesque, Atkinson Hyperlegible Next, Geist Mono and IBM Plex Sans Arabic come from Fontsource packages and are bundled with the site. No page requests a font or stylesheet from another host, and `scripts/audit-public.py` fails the build output if one does.

## Consequences

- The old stylesheets, fonts and gallery images are deleted, and `@fontsource/plus-jakarta-sans` and `@fontsource/jetbrains-mono` are uninstalled. A new page reuses the components and adds a page-family file only for rules no other page needs.
- The legacy aliases remain until no file uses them. New CSS uses `--kw-*` only, and a file that is touched for other reasons should switch to `--kw-*` at the same time.
- A change to the header, footer or any shared component must be made in both the Blade and the Astro component, or the parity test fails.
- German copy exists only on Home, Work and the CV, and every new German string needs a fluent review before release.
- The product screens on the home and Work pages are real captures of the demos. After a demo's look changes, run `docs/design/redesign/capture-screens.mjs` against a fresh build to refresh `public/screens/`.
