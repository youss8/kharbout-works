# Working in this repository

Read README.md for the product scope and CONTRIBUTING.md for the issue, branch and review workflow. Keep proposed catalogue entries labelled as planned until their examples run.

## Design rules (required for any visible change)

Before you change anything a visitor can see, read DESIGN.md from start to finish. This covers Blade, Livewire, Astro, React and Alpine files, stylesheets, and generated HTML in `docs/`. It is the only design system for this site. Use only its `--kw-*` tokens, its six page templates and its `kw-` components. The canonical stylesheet is `docs/design/redesign/kw.css`, and `docs/design/redesign/system.html` shows every component. If something you need is missing, add it to DESIGN.md and kw.css in the same change instead of styling it locally. Finish with the checklist in DESIGN.md section 11.

When pairing with Youssef, explain a new pattern and the problem it solves before using it. Implement requested code changes directly, including core React and TypeScript work.

Use Youssef’s verified Git identity and plain-English Conventional Commit messages. Preserve actual authorship and timestamps. Leave out automated attribution trailers and generator notices.

Follow the branch and commit naming conventions in CONTRIBUTING.md. Choose names that describe the feature, bug or document a maintainer will look for in Git history.
