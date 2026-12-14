import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { brotliDecompressSync, gunzipSync } from 'node:zlib';
import { precompress } from '../scripts/precompress.mjs';

// Repetitive text, like a real stylesheet, so the copies are certain to come out smaller.
const css = '.kw-card { display: grid; gap: var(--kw-space-4); }\n'.repeat(80);

async function folder(t) {
    const dir = await mkdtemp(join(tmpdir(), 'kw-precompress-'));
    t.after(() => rm(dir, { recursive: true, force: true }));
    return dir;
}

test('a text file over 1 KB gains Brotli and gzip copies that unpack to the original', async (t) => {
    const dir = await folder(t);
    await writeFile(join(dir, 'site.css'), css);
    assert.ok(Buffer.byteLength(css) >= 4096, 'the fixture is at least 4 KB');

    const result = await precompress(dir);

    const br = await readFile(join(dir, 'site.css.br'));
    const gz = await readFile(join(dir, 'site.css.gz'));
    assert.equal(brotliDecompressSync(br).toString(), css);
    assert.equal(gunzipSync(gz).toString(), css);
    assert.equal(result.files, 1);
    assert.equal(result.saved, Buffer.byteLength(css) - br.length);
});

test('small files and files that are not text are left alone', async (t) => {
    const dir = await folder(t);
    await writeFile(join(dir, 'tiny.js'), 'export {};\n'.repeat(18));
    await writeFile(join(dir, 'photo.png'), Buffer.alloc(8192, 7));

    const result = await precompress(dir);

    assert.deepEqual((await readdir(dir)).sort(), ['photo.png', 'tiny.js']);
    assert.deepEqual(result, { files: 0, saved: 0 });
});

test('files in nested folders are found', async (t) => {
    const dir = await folder(t);
    const { mkdir } = await import('node:fs/promises');
    await mkdir(join(dir, 'approach', 'case'), { recursive: true });
    await writeFile(join(dir, 'approach', 'case', 'index.html'), `<p>${'approach '.repeat(400)}</p>`);

    await precompress(dir);

    assert.deepEqual((await readdir(join(dir, 'approach', 'case'))).sort(), [
        'index.html',
        'index.html.br',
        'index.html.gz',
    ]);
});

test('a second run writes nothing new and never compresses a copy', async (t) => {
    const dir = await folder(t);
    await writeFile(join(dir, 'site.css'), css);
    await precompress(dir);
    const before = await stat(join(dir, 'site.css.br'));

    const again = await precompress(dir);

    assert.deepEqual(again, { files: 0, saved: 0 });
    assert.deepEqual((await readdir(dir)).sort(), ['site.css', 'site.css.br', 'site.css.gz']);
    assert.equal((await stat(join(dir, 'site.css.br'))).mtimeMs, before.mtimeMs);
});

test('a file that changed after its copies were written is compressed again', async (t) => {
    const dir = await folder(t);
    await writeFile(join(dir, 'site.css'), css);
    await precompress(dir);

    const changed = css.replace(/grid/g, 'flex');
    await writeFile(join(dir, 'site.css'), changed);
    const { utimes } = await import('node:fs/promises');
    const later = new Date(Date.now() + 5000);
    await utimes(join(dir, 'site.css'), later, later);

    const result = await precompress(dir);

    assert.equal(result.files, 1);
    assert.equal(brotliDecompressSync(await readFile(join(dir, 'site.css.br'))).toString(), changed);
});

test('a folder that does not exist is skipped', async (t) => {
    const dir = await folder(t);
    assert.deepEqual(await precompress(join(dir, 'missing')), { files: 0, saved: 0 });
});
