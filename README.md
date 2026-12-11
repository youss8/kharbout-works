# Kharbout Works

**The primary application uses the TALL stack.** Tailwind CSS 4.3.5, Alpine.js 3.17.5, Laravel 13.44.1, and Livewire 4.4.10. Laravel and Livewire serve the homepage, the Workbench, and the native Vault lifecycle preview. Laravel serves the Marked Up CV and case studies from the Astro build on the same origin. Astro and React support the secondary collection of browser demos, case studies, and downloadable resources.

Youssef Kharbout’s engineering portfolio includes two selected Hope Center case studies, six interactive system demonstrations, twenty reusable Vault kits, eleven prompt blueprints, five operations templates, four personal prototypes and English and German CVs.

[Logo and palette](docs/design/kharbout-works-logo-concept.png)

The homepage opens with the CV, selected work and a downloadable Laravel approval sample. The system explorer below contains three instruments. Choose a site to inspect retention, a calendar day to price leave, or a device to read its telemetry. Each instrument leads to its working demo and the engineering decisions behind it. The [Workbench](http://127.0.0.1:8000/workbench/) groups more workflow previews, reusable code and resources. [Watch the system explorer](docs/design/workbench-explorer.webp).

## Developer tools

- [Replay an approval race](http://127.0.0.1:8000/developer/request-trace/) or a retry after a lost response. Inspect recorded Laravel requests, database outcomes and the source lines behind them. Download the standalone app and run `composer install` and `composer test` from the extracted directory with PHP 8.4 and PDO SQLite.
- [Compare workflow changes](http://127.0.0.1:8000/developer/workflow-regression/) against the same acceptance cases. Download the runner and reproduce the result with Node.js 24.
- [Build a CSV test pack](http://127.0.0.1:8000/developer/csv-test-packs/) with repeatable input, expected row outcomes and a test adapter for your importer.
- [Install a Vault kit](http://127.0.0.1:8000/developer/vault-install/) or [compare one workflow test in React and Livewire](http://127.0.0.1:8000/developer/stack-parity/). The comparison labels the recorded PHP run and links to the implementation.
- [Compare SQL results](http://127.0.0.1:8000/developer/sql/) against a local SQLite fixture and download the worksheet and its expected-result test.

## Run a scenario or use an operations tool

- [Decide what to report](http://127.0.0.1:8000/scenarios/sponsor-report/) or [close a timesheet](http://127.0.0.1:8000/scenarios/close-timesheet/). Both scenarios use fictional data. Their versioned links reopen the same decisions on another device.
- [Test workflow permissions](http://127.0.0.1:8000/templates/workflow-tester/) against a sample approval flow or an imported contract. Export the contract, diagram and acceptance cases.
- [Check a KPI report](http://127.0.0.1:8000/templates/kpi-report-check/) by mapping CSV columns and reviewing the rows behind each period's pooled and site-average rates. The browser processes the file locally.
- [Build an approval workflow](http://127.0.0.1:8000/vault/recipes/approval-workflow/) with the downloadable React recipe. [Compare recorded prompt runs](http://127.0.0.1:8000/ai-kit/prompt-evidence/) in English and Arabic.
- Open the [hiring brief](http://127.0.0.1:8000/cv/#hiring-brief) for direct project evidence and both public CV PDFs. After changing the CV or profile, run `npm run build:resources` and `npm run export:cv` with Playwright Chromium installed. If the export can't launch Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to Playwright's headless shell (`chrome-headless-shell.exe` under `%LOCALAPPDATA%/ms-playwright/chromium_headless_shell-*/` on Windows). Check that each PDF is still one page, then rebuild the resources to include the regenerated PDFs.

## Run the workbench

Use PHP 8.4, Composer, Node.js 24 and npm. From a fresh checkout, run:

```sh
composer install
cp .env.example .env
php artisan key:generate
npm ci
npm run dev
```

`npm run dev` runs the whole site on one address, http://127.0.0.1:8000. It starts Laravel and Vite, which hot-reloads the Blade and Tailwind assets. It also rebuilds the Astro resources whenever their sources change. A rebuild takes about 20 seconds; reload the page when the terminal says the pages are updated. If a build fails, the last working pages stay online. Press Ctrl+C to stop everything. The main application uses file-backed sessions and synthetic fixtures and starts without a database.

For instant hot reload while you work on one Astro page, also run `npm run dev:resources` and open it on port 4321. `npm run build` produces the production assets.

Open the [local workbench](http://127.0.0.1:8000). Browse the [systems](http://127.0.0.1:8000/systems/), [vault](http://127.0.0.1:8000/vault/), [AI toolkit](http://127.0.0.1:8000/ai-kit/), [templates](http://127.0.0.1:8000/templates/), [lab](http://127.0.0.1:8000/lab/) and [CV](http://127.0.0.1:8000/cv/). Press Ctrl+K or Cmd+K to search. The CV lets you choose a print format and substitute an employer name for the current browser visit.

| Case study | Youssef’s direct ownership | Live demonstrations |
| --- | --- | --- |
| IT Operations & Asset Helpdesk | 100% solo architecture and build. Architecture-verified, held from live fleet rollout. | Service-desk SLA queue and endpoint estate monitor |
| HR Lifecycle Platform | Core contributor and co-architect on the three-developer pre-RMS team | Leave approval desk and attendance month with signed-contract reconstruction |
| Funding, Portfolio & KPI Analytics | Primary architect and full-stack builder of approximately 80% on a three-developer team | Pooled KPI ratios and funding flow with agreement health |

## Claude Code skills

The [Claude Code skills directory](http://127.0.0.1:8000/claude-code-skills/) groups guides by task. Search a skill name or alias, open its page and adapt the example prompt. Each guide lists its inputs, usage steps, source and a check for the result. Cowork features and standalone tools identify the environment they require. Prompts carry a **Planned** label until run in their intended assistant. Where a tool was exercised independently on a fixture, **Tool verification** gives the date and observed result. The [guide records](src/data/claude-skills/) also supply the workbench command search.

Filter by agent to see recorded example runs, publisher support, directory listings and reviewed standard-format files. Select **Tested examples only** to see prompts completed in the selected agent. The [UX Copy example](http://127.0.0.1:8000/claude-code-skills/design-ux-copy/#example-status) includes the three messages returned by Codex and the kiosk checks they passed. **Guide only** means the agent can load the workbench instructions and the original tool has separate requirements.

Each page offers a Markdown skill file, JSON record and ZIP containing both. Extract the guide folder into the project's `.agents/skills/` for Codex or `.claude/skills/` for Claude Code. The directory also offers a ZIP of every guide. Publisher links lead to the original files, repositories or native setup instructions, including any required tools and companion assets.

The download panel records which agent versions discovered the extracted guide in a fresh project. A discovery label is shown only while its skill name and frontmatter match the [dated discovery records](src/data/claude-skill-discovery.json).

## Prompt Builder

Open the [local Prompt Builder](http://127.0.0.1:8000/ai-kit/prompt-builder/) to build a prompt from scratch or start from an everyday or engineering workflow. Edit and export either variant, or save a draft on this device. The [setup and release guide](docs/prompt-builder.md) covers optional sign-in, sharing, AI runs, and staging verification.

## Architecture

Laravel routes requests through `public/index.php` and serves Blade layouts. Livewire owns the homepage and Workbench system readings, including the retention rollup, leave quote and endpoint telemetry. The PHP components read the same fictional fixtures used by the secondary demos. Alpine is bundled with Livewire and handles the command palette, theme and local disclosures. Vite compiles the Tailwind styles for Blade.

Astro builds the secondary resources into `dist/`. Laravel serves published files there under the existing resource URLs. Astro validates four Zod content collections. React 19 and TypeScript power some of the independent demos, including the service desk and developer tools. The diagram assets were rendered from Mermaid sources.

The Vault lists every kit as a card with its tier, evidence tag and cited source IDs. Search by keyword or original ID, filter by tier, refine by source system or category, and copy the filtered URL. Open a kit to try it: each kit runs inside an isolated preview with viewport, theme, writing direction, grayscale and implementation controls. The Alpine and React previews use the same source files shown in their code tabs. The Livewire 4 tab publishes reusable PHP and Blade source. [Try the lifecycle example on Livewire](http://127.0.0.1:8000/vault/livewire/status-gate-lifecycle/) to run its published implementation in the main application. Shiki highlights the files at build time with its high-contrast GitHub themes, and the browser fetches a source tab when it opens.

The Request Trace player replays recorded results from the standalone Laravel 13.44.1 approval API. The downloadable project uses PDO SQLite and runs locally after extraction. PHP and Composer run and verify the standalone API and Vault Livewire examples in separate environments. The SQL lab runs queries against an in-memory SQLite fixture in a browser worker using sql.js 1.17.0 and WebAssembly.

The Prompt Builder can store drafts on the device. When configured, its optional cloud features use Supabase Auth, PostgreSQL and Edge Functions for accounts, sharing and AI runs. [Prompt Builder setup](docs/prompt-builder.md)

The React and Alpine Vault previews run in sandboxed frames. Use the embedded Vault preview to persist demo layout and saved-view preferences.

Ctrl+K searches the generated index in English and Arabic. The matcher normalizes Arabic spelling, tries the other keyboard layout, tolerates small typos and gives recently or frequently selected destinations a higher rank on this device.

The case-study diagrams ship as light and dark SVG assets. After changing a Mermaid source, run `npx playwright install chromium` and `node scripts/render-system-diagrams.mjs` to refresh the assets.

## Design system

Every page follows the **Marked Up** design system in [DESIGN.md](DESIGN.md): `--kw-*` tokens, six page templates, one highlighter mark per page and the motion catalogue. The clickable [reference concept](docs/design/redesign/README.md) shows each template, and [ADR 0010](docs/adr/0010-marked-up-design-system.md) records why it replaced the earlier design. The tokens live in [src/styles/theme.css](src/styles/theme.css). The shared components, shell and motion styles in [src/styles/kw/](src/styles/kw/) load on both the Laravel and Astro pages, and [src/styles/kw/pages/](src/styles/kw/pages/) holds the rules for one family of pages each.

The fonts are self-hosted through Fontsource, so pages make no third-party font requests: Bricolage Grotesque for headings, Atkinson Hyperlegible Next for text, Geist Mono for code and figures, and IBM Plex Sans Arabic for Arabic content.

## Vault catalogue

The three extraction lists contain 97 original entries: 44 Project Tracking, 28 IT Helpdesk and 25 pre-RMS HR. The master blueprint curates these into 20 kits and explicitly cites 53 source IDs. Filter by tier, category, source system, keyword or original ID (for example, PT-25). Each kit displays its cited IDs. The provenance badge follows the system evidence in the upgrade blueprint. Each mixed-provenance entry identifies its clean-room addition. Existing preview URLs still open the earlier examples. [Vault source](src/content/vault/) · [Upgrade blueprint](VAULT_MASTER_BLUEPRINT.md)

| Tier | Kits in catalogue order |
| --- | --- |
| T1 · Primitives | 01 Status and urgency vocabulary · 02 Two-band progress and SLA drain · 03 Currency guard and leave balance · 04 Zero-safe queue signals · 05 Withheld pay and attendance day states |
| T2 · Controls and guards | 06 Shared assignee popover · 07 Role-scoped saved views · 08 Guarded edits and confirmations · 09 Failure, retry and formula-safe CSV · 10 Local Office and PDF preview · 11 Fail-closed role drawer |
| T3 · Workflows | 12 Bilingual Ask palette · 13 Lifecycle stepper and status gate · 14 Needs-action digest and versioned inbox · 15 CSV importer and configurable register · 16 Signed terms and dual-line org chart |
| T4 · Flagship engines | 17 Twelve-column desk and row packing · 18 Funding Sankey by currency · 19 Branch endpoint patch panel · 20 Gantt scheduling and month timesheet |

To reuse a kit, open its stack tab and copy each labelled file into the corresponding path. Compile the shared styles with Tailwind v4. For Alpine, register the default model factory as `vaultKit` before starting Alpine. React examples export a component. Livewire examples pair a namespaced PHP class with `resources/views/livewire/<kit-id>.blade.php`. Copy any kit-local app/, resources/ and public/ support files into the corresponding Laravel directories. The Office example ships four downloadable sample files and loads SheetJS and docx-preview on demand. Install the dependency versions recorded in package.json. For its Livewire example, add resources/js/office-preview/register.ts to the application’s Vite entries and copy the model, reader and sample files alongside it. [Design tokens](src/styles/theme.css) · [Preview styles](src/styles/vault-preview.css)

## How to Replace Starter Assets

| Asset | Edit | What changes |
| --- | --- | --- |
| AI Gems, skills and workflows | [AI kit entries](src/content/ai-kit/) | Keep the frontmatter schema and match each variable key to its Markdown token. Update the starter flag when replacing a blueprint. |
| Architecture and operations templates | [Template entries](src/content/templates/) | Edit the Markdown body, supported formats and optional JSON schema. |
| Lab projects | [Lab metadata](src/data/lab.ts) | Update the summary or supply a screenshot, repository URL or live URL. Each current prototype also has a working demonstration. |
| Optional German CV portrait | `public/photo.jpg` | Add a portrait and rebuild to include it in the German CV. |
| Career and contact information | [Profile](src/data/profile.ts) | Update the shared availability date, career focus, project highlights, leadership, and contact information. |

## Verify and deploy

```sh
composer test
npm run lint
npm run format:check
npm test
npx astro check
npm run build
npx playwright install chromium
npm run test:tall
npm run test:workbench
python scripts/audit-public.py
```

The TALL browser suite starts Laravel and exercises Livewire requests and secondary resources through the same server. The PHP suite also exercises the native leave approval rules in `App\Livewire\LeaveApprovalDesk`, which no page mounts yet. Use `PLAYWRIGHT_TALL_URL` to run it against an existing Laravel server.

The Astro browser suite serves the built `dist/` directory on loopback port 4339. Install Poppler (`pdfinfo` and `pdftotext` on PATH) for the A4 print checks. To exercise an existing local production preview, set `PLAYWRIGHT_WORKBENCH_URL`. To use a local Chromium executable for the workbench suite, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its path. Run `npm run preview` to serve the static output yourself. To run the smoke tests in Chromium, Firefox and WebKit, run `npx playwright install chromium firefox webkit` and `npm run test:smoke:browsers` after building.

ESLint checks the maintained workbench JavaScript, TypeScript, React and Astro source. Prettier checks changed workbench source and CSS. Published Vault source snapshots keep their original formatting and have separate reuse tests. Local formatting checks compare with HEAD. Set `FORMAT_BASE_REF` to a commit to check a wider change. Run `node scripts/format-workbench-changes.mjs --write` to format those files.

`scripts/audit-public.py` searches with ripgrep, so it needs the `rg` binary on PATH (a shell alias or wrapper function isn't enough). Run it after `npm run build:resources`.

The Node tests cover the seven shared domain kernels, schedule and timesheet transitions, contrast arithmetic, and a source and public-asset scan. To check private employer or product names, supply one name per line through the optional `VAULT_FORBIDDEN_TERMS` environment variable or GitHub Actions secret. The production audit also checks links and fixture integrity. [Vault upgrade verification](docs/vault-upgrade-verification.md) · [Earlier production checks](docs/production-verification.md)

To run the Livewire examples in isolation, create `test-results/livewire-runtime/`, then run `composer --working-dir=test-results/livewire-runtime require "laravel/framework:13.*" "livewire/livewire:4.*"` and `php tests/workbench/verify-livewire.php`. The check mounts and updates each component against the downloaded framework and checks the examples’ server-side actions. The verifier also builds the Office viewer using the copied files and a real Laravel Vite manifest. Run the following checks for schedule receipts, telemetry freshness and browser interactions against the Livewire client.

~~~sh
php tests/workbench/verify-tier4-contracts.php
npx playwright test --config tests/workbench/livewire.playwright.config.mjs
~~~

Set `PLAYWRIGHT_LIVEWIRE_PORT` to an available loopback port when 4398 is occupied or blocked. Set `PLAYWRIGHT_LIVEWIRE_URL` to use an already prepared local fixture server.

Vercel builds `Dockerfile.vercel` with its Container runtime. The image runs PHP 8.4 with FrankenPHP and Caddy, uses `public/` as the document root, and includes the generated resources in `dist/`. Give each Vercel environment its own stable, sensitive `APP_KEY` so Laravel can verify encrypted cookies and Livewire requests across instances. The image defaults to secure cookie sessions. Prompt Builder cloud settings remain optional. [Vercel Laravel deployment guide](https://vercel.com/kb/guide/laravel-php-with-docker)

For a release, verify the preview homepage, Workbench, CV, HR case study leave desk, and Vault lifecycle demo. Open a full browser tool and download an archive through the same origin. Once the preview and CI pass, merge to `main` and verify the production URL. [Production architecture](docs/adr/0009-serve-the-tall-portfolio.md)

To publish only the Astro resources on a static host, use Node 24, `npm run build:resources`, and output directory `dist`. Set `SITE_URL` for links and `PUBLIC_SOURCE_REF` to pin source links to the release commit.

Domain candidates are `youssefkharbout.dev`, `youss.dev`, `opskit.youss.dev` and `kharbout.dev`.

See the [entry authoring guide](docs/adding-an-entry.md), the [architecture decisions](docs/adr/) and the [security checklist](docs/SECURITY_CHECKLIST.md).

## Roadmap

Start by reusing one entry in another project and recording any missing dependency or unclear instruction as an issue. Add subsequent entries when they solve a specific task, have a runnable example and pass their verification steps. A tagged release follows maintainer review of the candidate and green CI.

[Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
