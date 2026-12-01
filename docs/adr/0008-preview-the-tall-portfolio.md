# Preview the portfolio on the TALL stack

**Status.** The preview is superseded by the [production TALL portfolio](0009-serve-the-tall-portfolio.md).

Laravel serves the preview homepage, CV and HR case study with Blade. The first Livewire workflow applies the leave desk's existing sample-data rules server-side. The preview keeps interactive controls, route paths and evidence that visitors already use.

Moving all routes in one change would require recreating generated pages, download formats and browser-only tools before anyone could exercise a Livewire workflow on the site. This preview migrates three routes and leaves production on its current Astro build. Unmigrated routes redirect to the public portfolio. The preview uses the generated command index and approval ZIPs as build artifacts.

Laravel and Livewire will take ownership of more routes and workflows in subsequent changes. Tools that need local files or offline processing can retain their browser implementations. Replace the Astro build and hosting configuration after the Laravel preview covers the public routes, link targets, downloads and existing browser checks.
