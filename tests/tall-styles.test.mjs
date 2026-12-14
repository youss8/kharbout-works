import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import test from 'node:test';

// The Livewire pages share one stylesheet (resources/css/workbench.css). The home film's styles are
// a second one (resources/css/home.css) that only the home view loads, after the shared one.
// These checks keep that split safe: nothing another page needs may move into the home stylesheet,
// and nothing that comes before it now may start styling the film.

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const imports = (path) =>
    [...read(path).matchAll(/@import\s+'(\.\.\/\.\.\/src\/[^']+\.css)'/g)].map((match) =>
        match[1].replace('../../', ''),
    );
const walk = (folder) =>
    readdirSync(new URL(`../${folder}`, import.meta.url), { withFileTypes: true }).flatMap(
        (entry) =>
            entry.isDirectory() ? walk(`${folder}/${entry.name}`) : [`${folder}/${entry.name}`],
    );

const HOME_VIEW = 'resources/views/livewire/home.blade.php';
const homeOnly = imports('resources/css/home.css');
const shared = imports('resources/css/workbench.css');

/** Every class a stylesheet names, without comments. */
const classesOf = (path) =>
    new Set(
        [
            ...read(path)
                .replace(/\/\*[\s\S]*?\*\//g, '')
                .matchAll(/\.(-?[_a-zA-Z][\w-]*)/g),
        ].map((match) => match[1]),
    );

test('the film stylesheet is loaded by the home entry and not by the shared one', () => {
    assert.deepEqual(homeOnly, ['src/styles/kw/film.css']);
    for (const sheet of homeOnly) assert.ok(!shared.includes(sheet), `${sheet} is in both entries`);
    assert.match(
        read('vite.config.js'),
        /input: \['resources\/js\/workbench\.ts', 'resources\/css\/home\.css'\]/,
    );
});

test('the layout leaves room for a page’s own files after the shared stylesheet, and the home view uses it', () => {
    const layout = read('resources/views/layouts/workbench.blade.php');
    const sharedAt = layout.indexOf("@vite('resources/js/workbench.ts', 'build')");
    const stackAt = layout.indexOf("@stack('head')");
    assert.ok(sharedAt > 0 && stackAt > sharedAt, 'the stack must follow the shared stylesheet');
    assert.ok(stackAt < layout.indexOf('</head>'));

    const home = read(HOME_VIEW);
    const pushed = home.match(/@push\('head'\)([\s\S]*?)@endpush/)?.[1] ?? '';
    assert.match(pushed, /@vite\('resources\/css\/home\.css', 'build'\)/);
    for (const view of walk('resources/views').filter((path) => path !== HOME_VIEW)) {
        assert.doesNotMatch(
            read(view),
            /resources\/css\/home\.css/,
            `${view} loads the home stylesheet`,
        );
    }
});

test('no other Laravel view, and nothing the shared script adds to them, uses a film class', () => {
    // Classes that only the film stylesheet defines. Shared ones it merely scopes (.kw-fig inside a
    // film card, .kw-curtain main:has(.cine)) are styled by the shared stylesheets too and may appear anywhere.
    const sharedClasses = new Set(shared.flatMap((sheet) => [...classesOf(sheet)]));
    const filmOnly = [...new Set(homeOnly.flatMap((sheet) => [...classesOf(sheet)]))].filter(
        (name) => !sharedClasses.has(name),
    );
    assert.ok(
        filmOnly.length > 40 && filmOnly.includes('cine-hero'),
        'the film classes were not read',
    );
    for (const name of filmOnly) {
        assert.match(
            name,
            /^(cine(-|__|$)|is-)/,
            `.${name} is not a film class: it belongs in a shared stylesheet`,
        );
    }

    // Everything that can put markup on a Livewire page other than the home page.
    const elsewhere = [
        ...walk('resources/views').filter((path) => path !== HOME_VIEW),
        ...walk('app'),
        ...walk('src/lib/kw').filter((path) => !/\/film(-scenes)?\.ts$/.test(path)),
        'src/components/layout/ask-palette.ts',
        'src/content/vault/status-gate-lifecycle/view.blade.php',
    ];
    for (const path of elsewhere) {
        assert.doesNotMatch(read(path), /(?<![\w-])cine(?![\w])/, `${path} uses a film class`);
    }
});

test('no shared stylesheet styles the film, so the order the two files load in cannot matter', () => {
    for (const sheet of [...shared, 'resources/css/workbench.css']) {
        assert.doesNotMatch(
            read(sheet).replace(/\/\*[\s\S]*?\*\//g, ''),
            /cine/,
            `${sheet} names a film class; put the rule in src/styles/kw/film.css`,
        );
    }
});

test(
    'the built shared stylesheet carries no film rule',
    {
        skip:
            !existsSync(new URL('../public/build/manifest.json', import.meta.url)) &&
            'run npm run build:tall first',
    },
    () => {
        const manifest = JSON.parse(read('public/build/manifest.json'));
        const entry = manifest['resources/js/workbench.ts'];
        const home = manifest['resources/css/home.css'];
        assert.ok(home?.isEntry, 'the home stylesheet is not a build entry');
        for (const file of entry.css) {
            assert.doesNotMatch(
                read(`public/build/${file}`),
                /\.cine/,
                `${file} still has film rules`,
            );
        }
        assert.match(read(`public/build/${home.file}`), /\.cine-hero/);
        assert.ok(statSync(new URL(`../public/build/${home.file}`, import.meta.url)).size > 0);
    },
);
