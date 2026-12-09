import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwind from '@tailwindcss/vite';
import vaultPreviews from './scripts/vault-previews.mjs';

// Publish only named assets so local files in public/ stay out of the static export.
// A name ending in / copies that whole folder, such as the demo screens both stacks show.
const staticFiles = new URL('./.astro/workbench-public/', import.meta.url);
const sandboxCors = {
    origin: ['null', /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/],
};
mkdirSync(staticFiles, { recursive: true });
for (const name of [
    'favicon.svg',
    'favicon-32.png',
    'apple-touch-icon.png',
    'robots.txt',
    'portfolio-share.png',
    'photo.jpg',
    'portrait.webp',
    'cv-international.pdf',
    'cv-dach.pdf',
    'screens/',
]) {
    const source = new URL('./public/' + name, import.meta.url);
    const target = new URL(name, staticFiles);
    // Clearing first keeps files removed from public/ out of the export.
    rmSync(target, { force: true, recursive: true });
    if (existsSync(source)) cpSync(source, target, { recursive: true });
}

export default defineConfig({
    site: process.env.SITE_URL || undefined,
    output: 'static',
    publicDir: fileURLToPath(staticFiles),
    integrations: [vaultPreviews(), react(), mdx()],
    vite: {
        configFile: false,
        plugins: [tailwind()],
        // Preview modules are public assets loaded by the Vault's opaque sandbox.
        preview: { cors: sandboxCors },
    },
    markdown: { shikiConfig: { themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' } } },
    devToolbar: { enabled: false },
});
