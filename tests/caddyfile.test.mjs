import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

// In production Caddy answers the files in dist/ itself; in local development and in PHPUnit
// App\Http\Controllers\ShowcaseController does. Both must publish exactly the same things. Caddy
// cannot be run on this machine, so these tests read the two files as text: they compare the
// lists, then replay the matchers' rules against the requests the controller's own test refuses.
const caddyfile = (await readFile(new URL('../Caddyfile', import.meta.url), 'utf8')).replace(/\r\n/g, '\n');
const controller = await readFile(
    new URL('../app/Http/Controllers/ShowcaseController.php', import.meta.url),
    'utf8',
);
const dockerfile = await readFile(new URL('../Dockerfile.vercel', import.meta.url), 'utf8');

/** The body of `public const NAME = [ ... ];` in the controller. */
function constant(name) {
    const found = controller.match(new RegExp(`public const ${name} = \\[(.*?)\\];`, 's'));
    assert.ok(found, `ShowcaseController::${name} is a public constant`);
    return found[1];
}

const roots = [...constant('ROOTS').matchAll(/'([^']+)'/g)].map((match) => match[1]);
const types = Object.fromEntries(
    [...constant('TYPES').matchAll(/'([^']+)'\s*=>\s*'([^']+)'/g)].map((match) => [match[1], match[2]]),
);

/** The lines between `@name {` and its closing brace, or between `handle @name {` and its own. */
function block(opening) {
    const start = caddyfile.indexOf(`\t${opening} {\n`);
    assert.notEqual(start, -1, `the Caddyfile has a "${opening}" block`);
    const end = caddyfile.indexOf('\n\t}\n', start);
    return caddyfile.slice(start, end).split('\n').slice(1).map((line) => line.trim());
}

/** What one named matcher asks of a request, read from its block. */
function matcher(name) {
    const lines = block(`@${name}`);
    const words = (prefix) => lines.find((line) => line.startsWith(prefix))?.slice(prefix.length).split(/\s+/) ?? [];
    const body = lines.join('\n');
    return {
        lines,
        paths: words('path '),
        refused: words('not path '),
        // Go and JavaScript read this pattern the same way, so it can be run here as it is.
        shape: new RegExp(lines.find((line) => line.startsWith('path_regexp ')).slice('path_regexp '.length)),
        root: body.match(/file \{\n\s*root (\S+)/)?.[1],
        tries: body.match(/try_files (.+)/)?.[1].split(/\s+/),
    };
}

/** Caddy's `path` rule: `*` at the start, the end or both ends stands for any text. */
function pathMatches(pattern, path) {
    const lower = path.toLowerCase();
    const text = pattern.toLowerCase();
    if (text.length > 1 && text.startsWith('*') && text.endsWith('*')) return lower.includes(text.slice(1, -1));
    if (text.startsWith('*')) return lower.endsWith(text.slice(1));
    if (text.endsWith('*')) return lower.startsWith(text.slice(0, -1));
    return lower === text;
}

/** The file under dist/ a matcher would pick for a request, or null when it does not match. */
function picked({ paths, refused, shape, tries }, path, files) {
    if (!paths.some((pattern) => pathMatches(pattern, path))) return null;
    if (refused.some((pattern) => pathMatches(pattern, path))) return null;
    if (!shape.test(path)) return null;
    for (const attempt of tries) {
        const file = attempt.replace('{path}', path).replace(/\/+/g, '/');
        if (files.includes(file)) return file;
    }
    return null;
}

const fileMatcher = matcher('showcaseFile');
const pageMatcher = matcher('showcasePage');
/** The file Caddy would send for a request, or null when the request goes on to Laravel. */
const served = (path, files) => picked(fileMatcher, path, files) ?? picked(pageMatcher, path, files);

// The same files tests/Feature/ShowcaseTest.php puts in its dist/ folder, plus compressed copies.
const dist = [
    '/developer/sql/index.html',
    '/developer/sql/index.html.br',
    '/approach/index.html',
    '/approach/index.html.br',
    '/approach/index.html.gz',
    '/developer/approval-api.zip',
    '/_astro/demo.js',
    '/_astro/demo.js.br',
    '/vault/preview/sample/index.html',
    '/search-index.json',
    '/private.json',
    '/index.html',
    '/developer/private.txt',
    '/developer/.local.json',
    '/developer/.hidden/index.html',
];

test('both matchers list every folder the controller publishes, and nothing else', () => {
    const expected = roots.flatMap((root) => (root.includes('.') ? [`/${root}`] : [`/${root}`, `/${root}/*`])).sort();
    assert.ok(roots.length >= 13, 'the roots were read from the controller');
    for (const found of [fileMatcher, pageMatcher]) {
        assert.deepEqual([...found.paths].sort(), expected);
        assert.equal(found.root, '/app/dist');
        assert.ok(found.lines.includes('method GET HEAD'), 'other methods are left to Laravel');
    }
});

test('the file matcher allows exactly the file types the controller publishes', () => {
    const listed = fileMatcher.shape.source.match(/\(\?i:([^)]+)\)\$$/)?.[1].split('|');
    assert.deepEqual(listed?.sort(), Object.keys(types).sort());
});

test('each file type is sent with the content type the controller sends', () => {
    const handle = block('handle @showcaseFile');
    for (const [extension, type] of Object.entries(types)) {
        assert.ok(handle.includes(`@${extension} path *.${extension}`), `a matcher for .${extension}`);
        const value = type.includes(' ') ? `"${type}"` : type;
        assert.ok(handle.includes(`header @${extension} >Content-Type ${value}`), `${type} for .${extension}`);
    }
    assert.ok(block('handle @showcasePage').includes('header >Content-Type "text/html; charset=UTF-8"'));
});

test('Caddy picks the files the controller serves', () => {
    assert.equal(served('/approach/', dist), '/approach/index.html');
    assert.equal(served('/approach/index.html', dist), '/approach/index.html');
    assert.equal(served('/developer/sql/', dist), '/developer/sql/index.html');
    assert.equal(served('/developer/approval-api.zip', dist), '/developer/approval-api.zip');
    assert.equal(served('/_astro/demo.js', dist), '/_astro/demo.js');
    assert.equal(served('/vault/preview/sample/', dist), '/vault/preview/sample/index.html');
    assert.equal(served('/search-index.json', dist), '/search-index.json');
    assert.equal(served('/_astro/DEMO.JS', ['/_astro/DEMO.JS']), '/_astro/DEMO.JS', 'the type check ignores case');
});

test('a folder asked for without its closing slash gets its index page, with no redirect', () => {
    assert.equal(served('/approach', dist), '/approach/index.html');
    assert.equal(served('/developer/sql', dist), '/developer/sql/index.html');
    // file_server alone would redirect /approach to /approach/. Rewriting to the file it found stops that.
    assert.ok(block('handle @showcasePage').includes('rewrite * {http.matchers.file.relative}'));
});

test('Caddy leaves to Laravel everything the controller refuses', () => {
    const refused = [
        '/private.json', // outside the published folders
        '/index.html',
        '/', // the Livewire home page
        '/workbench',
        '/developer/private.txt', // not a published file type
        '/developer/.local.json', // a dotfile
        '/developer/.hidden/', // a folder whose name starts with a dot
        '/developer/.hidden/index.html',
        '/developer/unknown/', // no such file
        '/developer/sql/missing.html',
        '/approach/index.html.br', // compressed copies are not pages
        '/approach/index.html.gz',
        '/_astro/demo.js.br',
        '/developer/approval api.zip', // a name with a character the controller refuses
        '/vault/livewire/status-gate-lifecycle', // a Livewire page under a published folder
    ];
    for (const path of refused) assert.equal(served(path, dist), null, path);
    // Even if a build ever wrote a file where the Livewire page lives, Laravel keeps the address.
    assert.equal(served('/vault/livewire/status-gate-lifecycle', ['/vault/livewire/status-gate-lifecycle/index.html']), null);
    for (const found of [fileMatcher, pageMatcher]) assert.ok(found.refused.includes('*/.*'));
});

test('requests Caddy does not answer still reach Laravel', () => {
    const tail = caddyfile.slice(caddyfile.lastIndexOf('handle @publicAsset'));
    assert.match(tail, /\n\tphp_server \{\n\t\ttry_files \{path\} index\.php\n\t\}\n\}\n$/);
    // A handle that answered 404 itself would hide Laravel's own 404 page.
    assert.doesNotMatch(block('handle @showcaseFile').join('\n'), /respond/);
    assert.doesNotMatch(block('handle @showcasePage').join('\n'), /respond/);
});

test('pages are checked again on every visit and fingerprinted files are kept', () => {
    for (const name of ['handle @showcaseFile', 'handle @showcasePage']) {
        assert.ok(block(name).includes('import showcase_cache'), name);
    }
    const cache = caddyfile.slice(caddyfile.indexOf('(showcase_cache) {'), caddyfile.indexOf('(showcase_file) {'));
    // Two rules that never match the same request, so their order cannot change the result.
    assert.match(cache, /@fingerprinted path \/_astro\/\*\n\theader @fingerprinted Cache-Control "public, max-age=31536000, immutable"/);
    assert.match(cache, /@checkedAgain not path \/_astro\/\*\n\theader @checkedAgain Cache-Control "public, no-cache"/);
});

test('compressed copies are sent when the browser accepts them, from dist/', () => {
    const file = caddyfile.slice(caddyfile.indexOf('(showcase_file) {'), caddyfile.indexOf('http://'));
    assert.match(file, /file_server \{\n\t\troot \/app\/dist\n\t\tprecompressed br gzip\n\t\}/);
    for (const name of ['handle @showcaseFile', 'handle @showcasePage']) {
        assert.equal(block(name).at(-1), 'import showcase_file', name);
    }
    // The copies are never addresses of their own, in dist/ or in public/.
    assert.match(caddyfile, /@notForVisitors path \/\.htaccess \*\.br \*\.gz\n\trespond @notForVisitors 404/);
});

test('the headers the controller sets are still set', () => {
    const sandbox =
        "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; sandbox allow-scripts allow-forms allow-downloads allow-popups allow-modals";
    assert.ok(controller.includes('; sandbox allow-scripts allow-forms allow-downloads allow-popups allow-modals'));
    assert.ok(caddyfile.includes(`@vaultPreview path /vault/preview/*\n\theader @vaultPreview >Content-Security-Policy "${sandbox}"`));
    assert.ok(caddyfile.includes('@astroAsset path /_astro/*\n\theader @astroAsset >Access-Control-Allow-Origin *'));
    for (const line of [
        `?Content-Security-Policy "frame-ancestors 'self'; base-uri 'self'; object-src 'none'"`,
        '?X-Frame-Options SAMEORIGIN',
        '?X-Content-Type-Options nosniff',
        '?Referrer-Policy strict-origin-when-cross-origin',
    ]) {
        assert.ok(caddyfile.includes(`\t\t${line}\n`), line);
    }

    const handle = block('handle @showcaseFile');
    assert.ok(handle.includes('@download path *.zip /claude-code-skills/download/*'));
    assert.ok(handle.includes('header @download Content-Disposition "attachment; filename={http.request.uri.path.file}"'));
});

test('files in public/ get a lifetime, and only files that exist there', () => {
    const lines = block('@publicAsset');
    assert.ok(lines.includes('path /build/assets/* *.webp *.jpg *.jpeg *.png *.svg *.ico *.pdf'));
    // Folders, dotfiles, PHP and the compressed copies stay with php_server.
    assert.ok(lines.includes('not path */.* */ *.php *.br *.gz'));
    assert.match(lines.join('\n'), /file \{\nroot \/app\/public\ntry_files \{path\}/);

    const handle = block('handle @publicAsset').join('\n');
    assert.match(handle, /@build path \/build\/assets\/\*\nheader @build Cache-Control "public, max-age=31536000, immutable"/);
    assert.match(
        handle,
        /@media not path \/build\/assets\/\*\nheader @media Cache-Control "public, max-age=86400, stale-while-revalidate=604800"/,
    );
    assert.match(handle, /file_server \{\nroot \/app\/public\nprecompressed br gzip/);
});

test('the image warms Laravel without freezing the runtime key', () => {
    const build = dockerfile.slice(dockerfile.indexOf('RUN npm run build'), dockerfile.indexOf('FROM base AS runtime'));
    assert.match(build, /RUN php artisan view:cache && php artisan event:cache/);
    const commands = dockerfile.split('\n').filter((line) => !line.trim().startsWith('#')).join('\n');
    assert.doesNotMatch(commands, /config:cache/, 'config:cache would store APP_KEY in the image');
    // Livewire builds its update address from APP_KEY, so a route table cached without the key
    // would not hold the address the page posts to.
    assert.doesNotMatch(commands, /route:cache/);

    for (const setting of [
        'opcache.enable=1',
        'opcache.validate_timestamps=0',
        'opcache.memory_consumption=192',
        'opcache.interned_strings_buffer=16',
        'opcache.max_accelerated_files=20000',
        'realpath_cache_size=4096K',
        'realpath_cache_ttl=600',
    ]) {
        assert.ok(dockerfile.includes(`echo '${setting}';`), setting);
    }
    // The compiled views and the event list must reach the runtime stage, owned by its user.
    assert.match(dockerfile, /COPY --from=build \/app\/bootstrap \.\/bootstrap/);
    assert.match(dockerfile, /COPY --from=build --chown=www-data:www-data \/app\/storage \.\/storage/);
    assert.match(dockerfile, /chown -R www-data:www-data \/app\/bootstrap\/cache/);
});
