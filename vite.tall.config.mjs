import { defineConfig } from 'vite';
import tailwind from '@tailwindcss/vite';

export default defineConfig({
    base: '/tall-build/',
    publicDir: false,
    plugins: [tailwind()],
    build: {
        assetsInlineLimit: 0,
        manifest: 'manifest.json',
        outDir: 'public/tall-build',
        rollupOptions: { input: 'resources/js/portfolio.ts' },
    },
});
