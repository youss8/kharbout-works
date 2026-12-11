import tailwindcss from '@tailwindcss/vite';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({ input: 'resources/js/workbench.ts', refresh: ['resources/views/**'] }),
        tailwindcss(),
    ],
    // The Astro build writes hundreds of pages here during `npm run dev`. Watching them would
    // reload the browser for nothing and, on Windows, lock the folders the build swaps into place.
    server: { watch: { ignored: ['**/dist/**', '**/.astro/**'] } },
});
