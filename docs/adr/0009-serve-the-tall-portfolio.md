# Serve the TALL portfolio on Vercel

**Status.** Accepted. This updates the [static workbench decision](0005-static-engineering-workbench.md) and the [TALL preview decision](0008-preview-the-tall-portfolio.md).

The public domain needs to serve the Laravel and Livewire workflows alongside the existing browser tools. The Vercel Container runtime runs Laravel on PHP 8.4 with FrankenPHP. Laravel owns the primary routes and serves the generated Astro resources on the same origin under their existing URLs. Livewire handles workflow actions over the same session as the page request.

The image builds Composer dependencies and both sets of frontend assets. Caddy exposes `public/`. Generated secondary files stay in `dist/`, where Laravel serves the published routes. The portfolio uses synthetic fixtures. Encrypted cookie sessions with a stable application key let Livewire updates work across container instances without a session database. Each Vercel environment has its own key.

Verify each release on a Vercel preview before merging. Run an actual Livewire update, visit the CV and HR case study, exercise a browser tool, and download an archive. Check the same public URL again after the production build. [Vercel Laravel guide](https://vercel.com/kb/guide/laravel-php-with-docker)
