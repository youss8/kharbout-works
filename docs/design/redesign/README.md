# Redesign concept: "Marked Up"

A clickable concept of the whole Kharbout Works site in the new design system. The rules are in [/DESIGN.md](../../../DESIGN.md), and this folder is their reference implementation.

## View it

```sh
cd docs/design/redesign
python -m http.server 4810 --bind 127.0.0.1
```

Then open http://127.0.0.1:4810/. Press Ctrl K (⌘ K on macOS) to search, and use the footer to switch the theme.

## What's here

| File | Shows | Template |
| --- | --- | --- |
| `index.html` | Home | T1 Story |
| `work.html`, `toolbox.html` | Work and Toolbox hubs | T2 Index |
| `case-study.html` | HR Lifecycle Platform case study | T4 Detail |
| `vault.html`, `skills.html`, `ai-kit.html`, `templates.html`, `lab.html` | Catalogues | T3 Catalogue |
| `vault-kit.html`, `skill.html` | Entry detail pages | T4 Detail |
| `developer-tool.html`, `prompt-builder.html`, `scenario.html` | Tools | T5 Workspace |
| `cv.html` | CV | T6 Document |
| `system.html` | Living style guide | — |
| `sitemap.html` | Every current route mapped to its new place and template | — |
| `kw.css`, `kw.js` | Canonical stylesheet and shell script | — |
| `shoot.mjs` | Desktop, phone and dark screenshots (reduced motion) for review | — |
| `motioncheck.mjs` | Scrolls every page with motion on and reports script errors, overflow and stuck reveals | — |
| `capture-screens.mjs` | Captures the real demo panels from a served build into `public/screens/` for the product screens | — |
| `the-request.html` | Concept (10 December 2026): the portfolio as one request the visitor reviews section by section, with design notes that can be switched off | Concept |
| `the-room.html`, `the-room.js` | Concept (10 December 2026): a walkable 3D developer's room built with three.js, with the site running on the desk computer. Its Night switch is the theme switch and shares the stored `yok-theme` choice | Concept |
| `models/`, `textures/` | Furniture, props, materials and window views for the room. Sources and licences are in `models/CREDITS.txt`; the Google Scanned Objects are CC BY 4.0 and must stay credited wherever the room is shown | — |
| `../cinematic/` | Concept (9 December 2026) for the scroll-directed home film. The film is now in production (DESIGN.md section 6), so this folder is a record, not a reference | Concept |

The three concepts are explorations, not part of the design system. The room and the cinematic film deliberately try patterns that DESIGN.md section 9 rejects for the live site (a 3D scene, an intro sequence), and the room loads three.js from a CDN. Nothing from them reaches production until it is written into DESIGN.md and `kw.css`. To view the room, serve this folder (it loads models over HTTP) and open `/the-room.html`.

## The big changes

- **One story for recruiters.** The home page answers who Youssef is, what he built and how to reach him in that order. Everything reusable moves behind a single **Toolbox**.
- **Three navigation items** (Work, Toolbox, CV) instead of a flat list of sections.
- **Six page templates** replace about fifteen page-specific stylesheets.
- **One signature:** a highlighter stroke on each page's key phrase, plus a status track that's used only for real sequences.
- **Motion that tells the story** (DESIGN.md section 8, M1–M13):
  - Pages arrive with a highlighter swipe, and a card's title morphs into the page title.
  - Headlines rise word by word.
  - The work sheet slides over the pinned hero, and the case files stack like folders.
  - The real `ApproveRequest.php` plays out line by line as you scroll, and the road to Germany moves sideways.
  - Cards follow the cursor with a spotlight, real numbers count up, the header gets out of the way, and the footer is revealed like a curtain.
  - All of it falls back to static layouts with reduced motion.
- **Reviewer mode:** visitors switch on the highlighter, mark anything on any page, and email their notes to Youssef. The notes stay in the browser until they choose to send them.
- **Honest evidence tags** on every demo, kit, prompt and skill (Tested, Recorded run, Planned, Synthetic data, Guide only).

## Rolled into production (done 1 December 2026)

The whole site now uses this design. [ADR 0010](../../adr/0010-marked-up-design-system.md) records the decision.

1. `src/styles/theme.css` holds the `--kw-*` tokens and maps them into Tailwind v4 `@theme` for both stacks. The earlier token names remain as aliases with Marked Up values, so older component files still read correctly. The fonts are self-hosted with Fontsource.
2. The shared shell (header, footer, palette, brief and case files) exists once as Blade components (`resources/views/components/kw/`) and once as Astro components (`src/components/kw/`) with identical markup. The TALL suite fails if the two headers or footers differ.
3. Every page was migrated template by template (T1 → T6). The old per-page stylesheets, the assembly home styles, the Archivo and Space Grotesk fonts and the Vault gallery images are deleted. Shared rules live in `src/styles/kw/components.css`, and rules for one family of pages live in `src/styles/kw/pages/` (`vault.css`, `catalogue.css`, `workspace.css` and `case-study.css`).
4. The Playwright suites and `tests/contrast.test.mjs` check the new tokens, and `tests/kw-styles.test.mjs` rejects raw hex colours and external requests in every `kw` stylesheet.
5. The product screens in `public/screens/` were recaptured from the restyled demos with `capture-screens.mjs`.
