import tailwindcss from '@tailwindcss/vite';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            // Page stylesheets that Blade views load with @vite inside @assets.
            input: ['resources/js/workbench.ts', 'src/styles/kw/pages/t10a.css'],
            refresh: ['resources/views/**'],
        }),
        tailwindcss(),
    ],
});
