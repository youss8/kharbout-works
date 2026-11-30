import tailwindcss from '@tailwindcss/vite';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({ input: 'resources/js/workbench.ts', refresh: ['resources/views/**'] }),
        tailwindcss(),
    ],
});
