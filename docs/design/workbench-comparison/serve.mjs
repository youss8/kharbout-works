import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const workbench = path.resolve(directory, '../../../dist');
const host = '127.0.0.1';
const basePort = Number(process.argv[2] ?? 4416);
if (!Number.isInteger(basePort) || basePort < 1024 || basePort > 65533) {
    throw new Error('Choose a starting port between 1024 and 65533.');
}
try {
    await stat(path.join(workbench, 'index.html'));
} catch {
    throw new Error('Build the workbench with npm run build before starting the comparison.');
}

const origins = {
    taste: `http://${host}:${basePort + 1}`,
    pro: `http://${host}:${basePort + 2}`,
};
const launcherOrigin = `http://${host}:${basePort}`;
// The launcher cannot read a different origin. Let each preview update its own Full size link.
const reportNavigation = `<script>if (parent !== window) {
    const report = () => parent.postMessage({ type: 'workbench-preview-url', url: location.href }, ${JSON.stringify(launcherOrigin)});
    addEventListener('pageshow', report);
    addEventListener('hashchange', report);
    addEventListener('popstate', report);
    window.navigation?.addEventListener('currententrychange', report);
}</script>`;
const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.md': 'text/markdown; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.mp4': 'video/mp4',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.zip': 'application/zip',
    '.pdf': 'application/pdf',
    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
const previewExtensions = new Set([
    '.css', '.js', '.svg', '.jpg', '.jpeg', '.png', '.webp', '.avif', '.woff', '.woff2', '.mp4',
]);
const transforms = new Map();

async function layoutFor(concept) {
    const file = path.join(directory, concept, 'layout.mjs');
    let version;
    try {
        version = (await stat(file)).mtimeMs;
    } catch (error) {
        if (error.code === 'ENOENT') return null;
        throw error;
    }
    if (transforms.get(concept)?.version !== version) {
        const { transform } = await import(pathToFileURL(file).href + '?v=' + version);
        transforms.set(concept, { version, transform });
    }
    return transforms.get(concept).transform;
}

function reply(req, res, status, body, type = 'text/plain; charset=utf-8') {
    res.writeHead(status, { 'Content-Type': type });
    res.end(req.method === 'HEAD' ? undefined : body);
}

async function serve(req, res, concept) {
    // Keep each preview on its own origin so device preferences and drafts are independent.
    if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.setHeader('Allow', 'GET, HEAD');
        return reply(req, res, 405, 'Method not allowed');
    }
    let pathname;
    try {
        pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
        return reply(req, res, 400, 'Invalid URL');
    }
    if (/[\\:\x00-\x1f]/.test(pathname) || pathname.split('/').some(part => part.startsWith('.'))) {
        return reply(req, res, 404, 'Page not found');
    }
    res.setHeader('Cache-Control', 'no-store');
    if (!concept) {
        if (pathname !== '/' && pathname !== '/index.html') return reply(req, res, 404, 'Page not found');
        const html = await readFile(path.join(directory, 'index.html'), 'utf8');
        return reply(req, res, 200, html.replace('__PREVIEW_ORIGINS__', JSON.stringify(origins)), types['.html']);
    }

    const ownAsset = pathname.startsWith('/__concept/');
    const relative = ownAsset ? pathname.slice('/__concept/'.length) : pathname.slice(1);
    if (ownAsset && !previewExtensions.has(path.extname(relative))) {
        return reply(req, res, 404, 'Asset not found');
    }
    const root = ownAsset ? path.join(directory, concept) : workbench;
    let file = path.resolve(root, relative);
    if (file !== root && !file.startsWith(root + path.sep)) return reply(req, res, 404, 'Page not found');
    const info = await stat(file);
    if (info.isDirectory()) {
        if (!pathname.endsWith('/')) {
            res.writeHead(301, { Location: pathname + '/' + new URL(req.url, 'http://localhost').search });
            return res.end();
        }
        file = path.join(file, 'index.html');
    }
    const ext = path.extname(file);
    if (ext === '.html') {
        const source = await readFile(file, 'utf8');
        const transform = await layoutFor(concept);
        const html = transform ? transform(source, pathname) : source;
        const head = '<link rel="stylesheet" href="/__concept/concept.css">'
            + '<script type="module" src="/__concept/concept.js"></script>' + reportNavigation;
        return reply(req, res, 200, html.replace('</head>', head + '</head>'), types[ext]);
    }
    // Embedded Vault examples load public assets from an opaque sandbox origin.
    if (req.headers.origin === 'null') res.setHeader('Access-Control-Allow-Origin', 'null');
    res.setHeader('Content-Type', types[ext] ?? 'application/octet-stream');
    if (req.method === 'HEAD') return res.end();
    const stream = createReadStream(file);
    stream.on('error', () => res.destroy());
    stream.pipe(res);
}

const servers = [];
try {
    for (const [offset, concept] of [null, 'taste', 'pro'].entries()) {
        const server = createServer((req, res) => {
            serve(req, res, concept).catch(error => {
                const missing = ['ENOENT', 'ENOTDIR'].includes(error.code);
                if (!missing) console.error(error);
                if (!res.headersSent) reply(req, res, missing ? 404 : 500, missing ? 'Page not found' : 'Preview failed');
                else res.destroy();
            });
        });
        await new Promise((resolve, reject) => {
            server.once('error', reject);
            server.listen(basePort + offset, host, resolve);
        });
        servers.push(server);
    }
    console.log(`Open the design comparison at http://${host}:${basePort}/`);
} catch (error) {
    servers.forEach(server => server.close());
    throw error;
}
