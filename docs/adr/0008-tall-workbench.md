# Run the workbench on the TALL stack

**Status.** Accepted. This updates [the static workbench decision](0005-static-engineering-workbench.md).

The portfolio demonstrates Laravel and Livewire workflow development. Visitors can now use those technologies on the homepage and Workbench. Laravel owns routing and Blade layouts. Livewire runs fixture-backed system readings and the Vault lifecycle example. Alpine handles navigation, search, theme, and local disclosures. Tailwind compiles the shared visual tokens and Blade utilities.

Keep the existing Astro resource build as a separately testable export. Laravel serves the generated documents, demo pages, asset modules, and downloads from their existing URLs. React runs in the secondary demos that use it. The existing Vault preview exposes React and Alpine source, and the lifecycle kit has a native Livewire preview backed by its published source.

The Laravel entry point needs a PHP host with `public/` as the document root. Build the TALL assets and the Astro resources before release. The optional Prompt Builder cloud features continue to use their own Supabase configuration.
