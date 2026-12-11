// Runs the whole site for local development behind one address: `npm run dev`.
//
// Laravel serves every page on http://127.0.0.1:8000. Vite hot-reloads the Blade and Tailwind
// assets. The Astro resources are rebuilt whenever their sources change, into a staging folder
// that replaces dist/ only once the build succeeds, so Laravel never serves a half-built site.
import { spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, renameSync, rmSync, watch } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = process.env.PORT || '8000';
const url = `http://127.0.0.1:${port}`;
const dist = join(root, 'dist');
// Vite and Astro never watch node_modules, so no dev server holds these folders open mid-swap.
const staging = join(root, 'node_modules', '.cache', 'dev-dist');
const retired = join(root, 'node_modules', '.cache', 'dev-dist-old');
const hotFile = join(root, 'public', 'hot');

// The Astro build reads these, including the kit sources and tests it shows as raw code.
const watchedFolders = ['src', 'kit', 'public', 'supabase'];
const watchedFiles = [
    'astro.config.mjs',
    'scripts/vault-previews.mjs',
    'tests/stack-parity.test.mjs',
    'tests/workbench/stack-parity-livewire.php',
];
const ignored =
    /(?:^|[\\/])(?:node_modules|dist|build|tall-build|test-results)(?:[\\/]|$)|^public[\\/]hot$/;

const useColour = process.stdout.isTTY && !process.env.NO_COLOR;
const colours = { dev: 36, laravel: 31, vite: 35, astro: 33 };
const tag = (name) => {
    const label = name.padEnd(7);
    return useColour ? `\x1b[${colours[name]}m${label}\x1b[0m` : label;
};
const log = (name, text) => {
    for (const line of String(text).split(/\r?\n/)) {
        if (line.trim()) process.stdout.write(`${tag(name)} | ${line}\n`);
    }
};

const services = new Set();
let stopping = false;

function start(name, command, args, { onLine, onExit } = {}) {
    const child = spawn(command, args, {
        cwd: root,
        env: { ...process.env, FORCE_COLOR: useColour ? '1' : '0' },
    });
    for (const stream of [child.stdout, child.stderr]) {
        createInterface({ input: stream }).on('line', (line) =>
            onLine ? onLine(line) : log(name, line),
        );
    }
    child.on('error', (error) => log(name, `Could not start ${command}: ${error.message}`));
    child.on('exit', (code) => {
        services.delete(child);
        onExit?.(code);
    });
    services.add(child);
    return child;
}

// A long-running service that stops: give Ctrl+C a moment to arrive before treating it as a crash.
const fatal = (name) => (code) => {
    setTimeout(() => {
        if (!stopping)
            stop(1, `${name} stopped (exit code ${code}), so the dev server is shutting down.`);
    }, 300);
};

function stop(code, reason) {
    if (stopping) return;
    stopping = true;
    if (reason) log('dev', reason);
    for (const child of services) {
        // php artisan serve runs PHP's built-in server as a child process, so stop the whole tree.
        if (process.platform === 'win32')
            spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
        else child.kill('SIGTERM');
    }
    // A stale hot file would point Blade pages at a Vite server that is no longer running.
    rmSync(hotFile, { force: true });
    rmSync(staging, { force: true, recursive: true });
    process.exit(code);
}

process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));

// Renaming a folder fails on Windows while a file inside it is open, such as one Laravel is sending.
function rename(from, to) {
    for (let attempt = 1; ; attempt++) {
        try {
            return renameSync(from, to);
        } catch (error) {
            if (attempt === 20) throw error;
            Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
        }
    }
}

function publish() {
    rmSync(retired, { force: true, recursive: true });
    try {
        if (existsSync(dist)) rename(dist, retired);
        rename(staging, dist);
    } catch {
        // Another program, such as an editor or Explorer, has a folder open. Copy the new pages
        // over dist/ instead, so dist/ is never left missing. Old hashed assets may linger there.
        cpSync(staging, dist, { recursive: true, force: true });
    }
    rmSync(retired, { force: true, recursive: true, maxRetries: 10 });
}

let building = false;
let queued = null;
let timer;

function build(reason) {
    if (stopping) return;
    if (building) {
        queued = reason;
        return;
    }
    building = true;
    log(
        'astro',
        reason ? `${reason} changed. Rebuilding the Astro pages...` : 'Building the Astro pages...',
    );
    const started = Date.now();
    const output = [];
    rmSync(staging, { force: true, recursive: true });
    start(
        'astro',
        process.execPath,
        [join(root, 'node_modules/astro/bin/astro.mjs'), 'build', '--outDir', staging],
        {
            onLine: (line) => output.push(line),
            onExit: (code) => {
                building = false;
                if (stopping) return;
                if (code === 0) {
                    try {
                        publish();
                        log(
                            'astro',
                            `Pages updated in ${((Date.now() - started) / 1000).toFixed(1)}s. Reload the browser to see them.`,
                        );
                    } catch (error) {
                        log(
                            'astro',
                            `The build passed but dist/ could not be replaced: ${error.message}`,
                        );
                    }
                } else {
                    log('astro', output.join('\n'));
                    log(
                        'astro',
                        `The build failed, so ${url} keeps serving the last working pages.`,
                    );
                }
                if (queued !== null) {
                    const next = queued;
                    queued = null;
                    build(next);
                }
            },
        },
    );
}

function changed(file) {
    if (ignored.test(file)) return;
    clearTimeout(timer);
    timer = setTimeout(() => build(file.replaceAll('\\', '/')), 300);
}

for (const folder of watchedFolders) {
    watch(
        join(root, folder),
        { recursive: true },
        (_event, file) => file && changed(join(folder, file)),
    );
}
for (const file of watchedFiles) {
    const folder = file.includes('/') ? file.slice(0, file.lastIndexOf('/')) : '.';
    const name = file.slice(file.lastIndexOf('/') + 1);
    watch(join(root, folder), (_event, entry) => entry === name && changed(file));
}

start('laravel', 'php', ['artisan', 'serve', '--host=127.0.0.1', `--port=${port}`, '--tries=1'], {
    onLine: (line) => {
        log('laravel', line);
        if (line.includes('Server running on')) {
            log(
                'dev',
                `Open ${url}. Every page, Blade and Astro, is served there. Press Ctrl+C to stop.`,
            );
        }
    },
    onExit: fatal('Laravel'),
});
start('vite', process.execPath, [join(root, 'node_modules/vite/bin/vite.js')], {
    onExit: fatal('Vite'),
});
build();
