# Redesign concept: "Marked Up"

A clickable concept of the whole Kharbout Works site in the new design system. The rules are in [/DESIGN.md](../../../DESIGN.md), and this folder is their reference implementation.

## View it

```sh
cd docs/design/redesign
python -m http.server 4810 --bind 127.0.0.1
```

Then open http://127.0.0.1:4810/. Press Ctrl K (⌘K on macOS) to search, and use the footer to switch the theme.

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

## Rolling it into production (not done yet)

1. Replace `src/styles/tokens.css`, `theme.css` and the Laravel Tailwind theme with the `--kw-*` tokens (mapped into Tailwind v4 `@theme`), and self-host the fonts with Fontsource.
2. Build the shared shell (header, footer, palette) once as Blade, Astro and React components with identical markup.
3. Migrate pages template by template (T1 → T6), deleting the old per-page stylesheets as each one lands.
4. Update the Playwright suites and `tests/contrast.test.mjs` to the new tokens.
