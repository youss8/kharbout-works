# Changelog

## Unreleased

- The home page's first screen is a new title card. The name stands at poster size with the claim under it, and the portrait rises out of an orange tile that stands on the four parts of the TALL stack. An orange cursor inks the name in, then lands on the stack and opens into the tile. The tower sways after the pointer and comes apart as you scroll on. It replaces the one-sentence first screen.
- The home page opens on a new title: the Kharbout Works logo fills with ink in the middle of the screen while the page loads, then rides up to its place in the header as the cover lifts. A click or a key speeds it up. It replaces the "100 checks passed" counter and its checklist.
- Added a "Page not found" page that keeps the header, search and footer and links to the five destinations, in place of the bare server error.
- Every tab title now reads "Page — Kharbout Works", including the Toolbox and the Livewire lifecycle preview, which had no site name.
- Vault search finds the three kits of the approval workflow recipe when you search "approval". The AI toolkit's kind and category counts follow the other active filters, and the Claude Code skills empty state offers Clear filters.
- Vault kit, Lab prototype and template names are in sentence case, like the rest of the site.
- The Proof page's test run no longer asks you to press buttons that are further down the page, and the home cutover's label stays inside the frame at both ends of the wipe.
- The Developer tools page reads each tool's evidence tag from the Toolbox data, so a tool carries the same tag on both pages. The kit installer is Tested on both, after its smoke test.
- Tab bars scroll sideways on a phone instead of squeezing their labels over each other, and the CV's print format switch keeps both options side by side.
- On a phone the home film's scene counter is left out, because it covered links and card text in the bottom corner. The AI toolkit's template band shows its variable names from 640px, where they fit.
- Removed the retired German site translation: every `data-de` attribute, the German props of the shared components and the script that swapped them in. The CV's "Deutsch / DACH" print format is unchanged, and the design mockups no longer offer the EN/DE switch.
- Arabic inside a heading, link or button now uses IBM Plex Sans Arabic instead of a system font, as in the Prompt Builder's Arabic interface.
- A catalogue's filter bar folds away its helper text and group labels while it is pinned under the header, so it covers less of the page (218px to 164px on a 1024px screen).
- Every Vault live preview now has an unbroken heading outline, and the spreadsheet importer kit's two section headings are h3 in its Alpine, React and Livewire versions. Kit provenance reads "Observed in codebase" in sentence case.
- Skill guide tables can be scrolled with the keyboard, and their screen-reader caption keeps the space before the skill name.
- Put every page on one frame: the same full-width edges as the home page at every screen size, capped at 1920px. The Approach strip, the Toolbox wall and the CV now sit on it too.
- Thinned every box border and leading edge to 1px and replaced the one two-colour line with a solid one.
- Added a Developer tools section with a recorded Laravel approval race and retry, a downloadable Laravel reference app, a workflow regression runner, a CSV fixture builder, an SQLite worksheet, installable Vault kits and a React and Livewire comparison.
- Added a source ZIP to every published entry, with its usage guide, requirements and MIT license.
- Added keyboard search on Browse and Entry. Ctrl+K or Cmd+K opens it, the arrow keys move between matches, Enter selects one and Escape returns focus.
- Published the same search dialog as the seventh entry, with a standalone React example.

- Added shareable catalogue search and category filters with empty results and reset.
- Added a copy-code component with clipboard confirmation and keyboard-accessible failure feedback.
- Added reusable examples in Pages, Utilities, Modules and AI tools, with source and verification instructions.
- Added German and Arabic catalogue interfaces, including RTL layout and persisted language selection.
- Added a Docker preview and browser regression checks.
