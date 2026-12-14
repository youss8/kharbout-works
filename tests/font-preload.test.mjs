import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';

// Both layouts preload the two fonts every first screen is set in: the display face and the body's
// regular weight (DESIGN.md section 4). A preload only helps when its address is the one the
// stylesheet's @font-face rule asks for; a different address downloads the font twice.

const at = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => readFileSync(at(path), 'utf8');

const FONTS = [
    '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wdth-normal.woff2',
    '@fontsource/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-400-normal.woff2',
];
const NAMES = FONTS.map((path) => path.split('/').pop().replace('.woff2', ''));

const preloads = (html) =>
    [...html.matchAll(/<link\b[^>]*\brel="preload"[^>]*>/g)]
        .map((match) => match[0])
        .filter((tag) => /\bas="font"/.test(tag));

test('the two files are the ones the font stylesheet asks for', () => {
    const fonts = read('src/styles/kw/fonts.css');
    assert.match(fonts, /@fontsource-variable\/bricolage-grotesque\/wdth\.css/);
    assert.match(fonts, /@fontsource\/atkinson-hyperlegible-next\/latin-400\.css/);
    for (const path of FONTS)
        assert.ok(existsSync(at(`node_modules/${path}`)), `${path} is missing`);
    assert.match(
        read('node_modules/@fontsource-variable/bricolage-grotesque/wdth.css'),
        /bricolage-grotesque-latin-wdth-normal\.woff2/,
    );
    assert.match(
        read('node_modules/@fontsource/atkinson-hyperlegible-next/latin-400.css'),
        /atkinson-hyperlegible-next-latin-400-normal\.woff2/,
    );
});

test('the Livewire layout preloads exactly those two, ahead of its stylesheet', () => {
    const layout = read('resources/views/layouts/workbench.blade.php');
    const tags = preloads(layout);
    assert.equal(tags.length, 2);
    for (const [index, tag] of tags.entries()) {
        assert.ok(tag.includes(`Vite::asset('node_modules/${FONTS[index]}', 'build')`), tag);
        assert.match(tag, /type="font\/woff2"/);
        assert.match(tag, /\bcrossorigin\b/);
        assert.ok(
            layout.indexOf(tag) < layout.indexOf("@vite('resources/js/workbench.ts', 'build')"),
        );
    }
});

test('the Astro layout preloads exactly those two', () => {
    const layout = read('src/components/layout/BaseLayout.astro');
    for (const path of FONTS)
        assert.ok(layout.includes(`from '${path}?url'`), `${path} is not imported`);
    const tags = [...layout.matchAll(/<link rel="preload"[^>]*\/>/g)].map((match) => match[0]);
    assert.deepEqual(tags, [
        '<link rel="preload" as="font" type="font/woff2" href={displayFont} crossorigin />',
        '<link rel="preload" as="font" type="font/woff2" href={bodyFont} crossorigin />',
    ]);
});

test(
    'the Livewire build gives the preload and the stylesheet one address per font',
    { skip: !existsSync(at('public/build/manifest.json')) && 'run npm run build:tall first' },
    () => {
        const manifest = JSON.parse(read('public/build/manifest.json'));
        const css = manifest['resources/js/workbench.ts'].css
            .map((file) => read(`public/build/${file}`))
            .join('\n');
        for (const path of FONTS) {
            // Vite::asset() in the layout reads this entry.
            const file = manifest[`node_modules/${path}`]?.file;
            assert.ok(file, `${path} is not in the manifest`);
            assert.ok(existsSync(at(`public/build/${file}`)));
            assert.ok(
                css.includes(`url(/build/${file})`),
                `the stylesheet does not ask for /build/${file}`,
            );
        }
    },
);

// The static pages are checked in the files `npm run build:resources` writes. A dist/ folder built
// before the layout last changed says nothing about it, so the check waits for a fresh build.
const page = 'dist/proof/index.html';
const fresh =
    existsSync(at(page)) &&
    statSync(at(page)).mtimeMs > statSync(at('src/components/layout/BaseLayout.astro')).mtimeMs;

test(
    'a built static page preloads the two fonts at the addresses its stylesheet asks for',
    {
        skip:
            !fresh &&
            'run npm run build:resources first (dist/ is missing or older than the layout)',
    },
    () => {
        const html = read(page);
        const tags = preloads(html);
        assert.equal(tags.length, 2, 'exactly two fonts are preloaded');
        const css = readdirSync(at('dist/_astro'))
            .filter((name) => name.endsWith('.css'))
            .map((name) => read(`dist/_astro/${name}`))
            .join('\n');
        for (const [index, tag] of tags.entries()) {
            assert.match(tag, /type="font\/woff2"/);
            assert.match(tag, /\bcrossorigin\b/);
            const href = tag.match(/href="([^"]+)"/)?.[1] ?? '';
            assert.match(href, new RegExp(`^/_astro/${NAMES[index]}\\.[\\w-]+\\.woff2$`));
            assert.ok(existsSync(at(`dist${href}`)), `${href} was not built`);
            assert.ok(
                css.includes(`url(${href})`),
                `no stylesheet asks for ${href}: the font would download twice`,
            );
        }
        // The preloads come before the stylesheet, or the browser has nothing to gain from them.
        assert.ok(html.indexOf(tags[0]) < html.indexOf('rel="stylesheet"'));
    },
);
