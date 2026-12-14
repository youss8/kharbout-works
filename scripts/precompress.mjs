// Writes a Brotli (.br) and a gzip (.gz) copy beside every built text file:
// `node scripts/precompress.mjs` covers dist/ and public/build/, or pass folders as arguments.
//
// Caddy can gzip a response while it sends it, but it cannot produce Brotli, and compressing on
// every request costs time. With the copies already on disk, `file_server { precompressed br gzip }`
// sends the smallest one the browser accepts and does no work. Doing it once at build time also
// lets us afford the slowest, smallest settings.
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { brotliCompress, constants, gzip } from 'node:zlib';

const brotli = promisify(brotliCompress);
const gz = promisify(gzip);

// Text formats only. Images, fonts and archives are compressed already and would not shrink.
const TEXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.svg', '.md', '.wasm']);
// Below this size the saving is smaller than the cost of an extra file to look up.
const SMALLEST = 1024;
// How many files are compressed at the same time.
const TOGETHER = 8;

/** Every file under `dir`, at any depth. A folder that does not exist has none. */
async function filesIn(dir) {
    let entries;
    try {
        entries = await readdir(dir, { withFileTypes: true });
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw error;
    }
    const found = [];
    for (const entry of entries) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) found.push(...(await filesIn(path)));
        else if (entry.isFile()) found.push(path);
    }
    return found;
}

/** True when `copy` exists and was written after `source` last changed. */
async function upToDate(copy, source) {
    try {
        return (await stat(copy)).mtimeMs >= source.mtimeMs;
    } catch {
        return false;
    }
}

/** Compresses one file. Returns the bytes Brotli saved, or null when nothing was written. */
async function compress(path) {
    const source = await stat(path);
    if (source.size < SMALLEST) return null;
    if ((await upToDate(`${path}.br`, source)) && (await upToDate(`${path}.gz`, source))) return null;

    const original = await readFile(path);
    const [br, gzipped] = await Promise.all([
        brotli(original, {
            params: {
                [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
                [constants.BROTLI_PARAM_SIZE_HINT]: original.length,
            },
        }),
        gz(original, { level: constants.Z_BEST_COMPRESSION }),
    ]);
    // A copy that is not smaller would make the response bigger, so the plain file stays alone.
    if (br.length >= original.length || gzipped.length >= original.length) return null;

    await Promise.all([writeFile(`${path}.br`, br), writeFile(`${path}.gz`, gzipped)]);
    return original.length - br.length;
}

/**
 * Writes `.br` and `.gz` copies beside the text files under `dir`.
 * `files` counts the files compressed in this run, `saved` the bytes Brotli took off them.
 */
export async function precompress(dir) {
    // The extension check also keeps an earlier run's .br and .gz copies from being compressed.
    const paths = (await filesIn(dir)).filter((path) => TEXT.has(extname(path).toLowerCase()));
    let files = 0;
    let saved = 0;
    for (let start = 0; start < paths.length; start += TOGETHER) {
        const results = await Promise.all(paths.slice(start, start + TOGETHER).map(compress));
        for (const bytes of results) {
            if (bytes === null) continue;
            files += 1;
            saved += bytes;
        }
    }
    return { files, saved };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    const root = fileURLToPath(new URL('..', import.meta.url));
    const folders = process.argv.length > 2 ? process.argv.slice(2) : [join(root, 'dist'), join(root, 'public', 'build')];
    for (const folder of folders) {
        const { files, saved } = await precompress(folder);
        console.log(`${folder}: compressed ${files} files, ${(saved / 1024).toFixed(0)} KB smaller with Brotli`);
    }
}
