import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { chromium, expect, firefox, test } from '@playwright/test';

/**
 * The next page is rendered out of sight when its link is hovered or pressed (Speculation Rules,
 * DESIGN.md M1), and its motion must wait until the reader opens it.
 *
 * Why this file starts its own Chromium: Playwright attaches DevTools to the page, and Chromium
 * then refuses every prerender with "PrerenderingDisabledByDevTools". A prerender only survives a
 * client that attaches to the tab, so `openTab` below talks to the browser over a plain WebSocket
 * and follows the tab from the old page to the prerendered one.
 *
 * The link is pressed and held, not hovered: a press starts the prerender in every Chromium build
 * (the headless shell has no hover heuristic), and the hold is the time the page waits unseen.
 *
 * Runs with playwright.workbench.config.mjs (the built Astro site, `astro preview` on port 4339).
 * `PLAYWRIGHT_CHROMIUM_EXECUTABLE` picks the browser; otherwise Playwright's headless shell is used.
 */

const HOLD = 1500;
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Each test drives its own browser and reads timings. Side by side they slow one another down
// enough to blur those timings, so they take turns.
test.describe.configure({ mode: 'serial' });

function chromiumExecutable() {
    if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE)
        return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
    const full = chromium.executablePath();
    // …/ms-playwright/chromium-1255/chrome-win64/chrome.exe → …/ms-playwright/chromium_headless_shell-1255/
    const revision = dirname(dirname(full));
    const shellHome = revision.replace(/chromium-(\d+)$/, 'chromium_headless_shell-$1');
    if (shellHome !== revision && existsSync(shellHome)) {
        for (const folder of readdirSync(shellHome, { withFileTypes: true })) {
            if (!folder.isDirectory()) continue;
            const file = readdirSync(join(shellHome, folder.name)).find((name) =>
                /^(chrome-headless-shell|headless_shell)(\.exe)?$/.test(name),
            );
            if (file) return join(shellHome, folder.name, file);
        }
    }
    return full;
}

/** One Chromium tab, driven over the tab target so that prerendering stays allowed. */
async function openTab({ reducedMotion = false } = {}) {
    const profile = mkdtempSync(join(tmpdir(), 'kw-prerender-'));
    const child = spawn(
        chromiumExecutable(),
        [
            '--headless',
            '--remote-debugging-port=0',
            `--user-data-dir=${profile}`,
            '--no-first-run',
            // Playwright starts its own Chromium this way too. A CI runner does not let Chromium
            // build its sandbox, and it only ever opens this site's own pages here.
            '--no-sandbox',
            '--window-size=1280,800',
            ...(reducedMotion ? ['--force-prefers-reduced-motion'] : []),
            'about:blank',
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] },
    );
    const endpoint = await new Promise((resolve, reject) => {
        let output = '';
        child.stderr.on('data', (chunk) => {
            output += chunk;
            const found = output.match(/DevTools listening on (ws:\/\/\S+)/);
            if (found) resolve(found[1]);
        });
        child.once('exit', () => reject(new Error(`Chromium did not start: ${output}`)));
        setTimeout(() => reject(new Error(`Chromium gave no DevTools address: ${output}`)), 20_000);
    });
    const socket = new WebSocket(endpoint);
    await new Promise((resolve, reject) => {
        socket.onopen = resolve;
        socket.onerror = () => reject(new Error('Could not connect to Chromium'));
    });

    let lastId = 0;
    const pending = new Map();
    /** Page sessions under the tab: the page on screen, and a prerendered page while one waits. */
    const pages = [];
    socket.onmessage = ({ data }) => {
        const message = JSON.parse(data);
        if (message.id) {
            const call = pending.get(message.id);
            pending.delete(message.id);
            if (message.error) call.reject(new Error(message.error.message));
            else call.resolve(message.result);
            return;
        }
        const info = message.params?.targetInfo;
        if (message.method === 'Target.attachedToTarget' && info.type === 'page')
            pages.push({ sessionId: message.params.sessionId, info });
        if (message.method === 'Target.targetInfoChanged') {
            // On activation the prerendered page loses its "prerender" subtype and becomes the page on screen.
            const page = pages.find((entry) => entry.info.targetId === info.targetId);
            if (page) page.info = info;
        }
        if (message.method === 'Target.detachedFromTarget') {
            const index = pages.findIndex((entry) => entry.sessionId === message.params.sessionId);
            if (index >= 0) pages.splice(index, 1);
        }
    };
    const send = (method, params = {}, sessionId) =>
        new Promise((resolve, reject) => {
            pending.set(++lastId, { resolve, reject });
            socket.send(JSON.stringify({ id: lastId, method, params, sessionId }));
        });

    const { targetInfos } = await send('Target.getTargets', { filter: [{ type: 'tab' }] });
    const { sessionId: tabSession } = await send('Target.attachToTarget', {
        targetId: targetInfos[0].targetId,
        flatten: true,
    });
    await send(
        'Target.setAutoAttach',
        { autoAttach: true, waitForDebuggerOnStart: false, flatten: true },
        tabSession,
    );

    const shown = () => pages.find((page) => page.info.subtype !== 'prerender');
    const waiting = () => pages.find((page) => page.info.subtype === 'prerender');
    const evaluateIn = async (page, expression) => {
        const { result, exceptionDetails } = await send(
            'Runtime.evaluate',
            { expression, awaitPromise: true, returnByValue: true },
            page.sessionId,
        );
        if (exceptionDetails)
            throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
        return result.value;
    };
    const until = async (read, what, timeout = 15_000) => {
        const end = Date.now() + timeout;
        for (;;) {
            try {
                const value = await read();
                if (value) return value;
            } catch {
                // The page is between documents; ask again.
            }
            if (Date.now() > end) throw new Error(`Timed out waiting for ${what}`);
            await pause(25);
        }
    };
    const mouse = (type, x, y, extra = {}) =>
        send('Input.dispatchMouseEvent', { type, x, y, ...extra }, shown().sessionId);
    let held = [0, 0];

    return {
        /** Run an expression in the page on screen. */
        evaluate: (expression) => evaluateIn(shown(), expression),
        /** Run an expression in the page that is prerendered and not yet shown. */
        evaluateWaiting: (expression) => evaluateIn(waiting(), expression),
        hasWaitingPage: () => Boolean(waiting()),
        untilTrue: (expression, timeout) =>
            until(() => evaluateIn(shown(), expression), expression, timeout),
        untilWaitingPage: (pathname) =>
            until(
                () =>
                    waiting() &&
                    evaluateIn(
                        waiting(),
                        `document.readyState === 'complete' && location.pathname === ${JSON.stringify(pathname)}`,
                    ),
                `a prerendered ${pathname}`,
            ),
        async goto(url) {
            await send('Page.navigate', { url }, shown().sessionId);
            await this.untilTrue(
                `document.readyState === 'complete' && location.href === ${JSON.stringify(url)}`,
            );
        },
        /** Move onto a link and press the button without letting go. */
        async press(selector) {
            await evaluateIn(
                shown(),
                `document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: 'center', behavior: 'instant' })`,
            );
            // The link may still be moving (a reveal, a smooth scroll): wait until it is under the pointer.
            const [x, y] = await until(
                () =>
                    evaluateIn(
                        shown(),
                        `(() => {
                            const el = document.querySelector(${JSON.stringify(selector)});
                            const box = el.getBoundingClientRect();
                            const at = [box.left + box.width / 2, box.top + box.height / 2];
                            return el.contains(document.elementFromPoint(...at)) ? at : null;
                        })()`,
                    ),
                `${selector} to be clickable`,
            );
            await mouse('mouseMoved', 1, 1);
            await mouse('mouseMoved', x, y);
            await mouse('mousePressed', x, y, { button: 'left', clickCount: 1 });
            held = [x, y];
        },
        /** Let go: the click lands and the browser opens the link. */
        release: () => mouse('mouseReleased', ...held, { button: 'left', clickCount: 1 }),
        async close() {
            try {
                await send('Browser.close');
            } catch {
                // Already gone.
            }
            socket.close();
            if (child.exitCode === null)
                await new Promise((resolve) => child.once('exit', resolve));
            try {
                rmSync(profile, { recursive: true, force: true });
            } catch {
                // Windows can still hold the profile for a moment; the temp folder is cleared later.
            }
        },
    };
}

/** What a page looks like to the motion system, read in one go. */
const STATE = `(() => {
    const root = document.documentElement;
    // Time-driven animations of the page itself: not the scroll-driven ones, and not the M1 wipe,
    // whose animations sit on the ::view-transition pseudo-elements while the page takes over.
    const timed = document
        .getAnimations()
        .filter(
            (a) =>
                a.timeline === document.timeline &&
                !(a.effect?.pseudoElement ?? '').startsWith('::view-transition'),
        );
    const navigation = performance.getEntriesByType('navigation')[0];
    return {
        prerendering: document.prerendering,
        waitMark: root.hasAttribute('data-kw-wait'),
        started: root.classList.contains('kw-js'),
        splitWords: document.querySelectorAll('main h1 .kw-w').length,
        running: timed.filter((a) => a.playState === 'running').length,
        moved: timed.filter((a) => Number(a.currentTime) > 0).length,
        animations: timed.length,
        activationStart: navigation.activationStart,
        now: performance.now(),
        age: Date.now() - performance.timeOrigin,
        rise: timed
            .filter((a) => a.animationName === 'kw-rise' && a.effect.target.closest('main h1'))
            .map((a) => ({ currentTime: Number(a.currentTime), startTime: a.startTime })),
        morph: (() => { try { return sessionStorage.getItem('kw-morph'); } catch { return null; } })(),
        filmSeen: (() => { try { return sessionStorage.getItem('kw-film-seen'); } catch { return null; } })(),
        cover: Boolean(document.querySelector('.cine-pre')),
        opening: root.classList.contains('cine-opening'),
    };
})()`;

let tab;
test.afterEach(async () => {
    await tab?.close();
    tab = undefined;
});

test('a prerendered page holds its headline rise until it is shown', async ({ baseURL }) => {
    tab = await openTab();
    await tab.goto(new URL('/', baseURL).href);
    // The opening title covers the home page; the link can only be pressed once the cover has lifted.
    await tab.untilTrue(`!document.querySelector('.cine-pre')`, 20_000);
    await tab.press('.kw-nav a[href="/approach/"]');
    await tab.untilWaitingPage('/approach/');
    await pause(HOLD);

    const before = await tab.evaluateWaiting(STATE);
    expect(before.prerendering).toBe(true);
    expect(before.waitMark).toBe(true);
    // No script has started: nothing is observed or timed while the page is out of sight.
    expect(before.started).toBe(false);
    // The title's words are wrapped when the page is built (M3), so its rise already exists as a
    // CSS animation. It must be one of the animations held below, not one that has moved.
    expect(before.splitWords).toBeGreaterThan(0);
    expect(before.rise.length).toBe(before.splitWords);
    // Every CSS animation that already exists is held on its first frame.
    expect(before.running).toBe(0);
    expect(before.moved).toBe(0);

    // The M1 wipe must still play when the prerendered page takes over.
    await tab.evaluateWaiting(
        `addEventListener('pagereveal', (event) => { window.__kwWipe = Boolean(event.viewTransition); })`,
    );
    await tab.release();
    await tab.untilTrue(`location.pathname === '/approach/' && document.prerendering === false`);
    // Wait for the first frame after activation: only then does an animation have a start time.
    await tab.untilTrue(
        `document.getAnimations().some((a) => a.animationName === 'kw-rise' && a.startTime !== null)`,
    );
    const after = await tab.evaluate(STATE);

    expect(after.activationStart).toBeGreaterThan(0);
    // The page really waited: it is older than the hold, yet it was shown only a moment ago.
    expect(after.age).toBeGreaterThan(HOLD);
    expect(after.waitMark).toBe(false);
    expect(after.started).toBe(true);
    expect(after.splitWords).toBeGreaterThan(0);
    expect(after.rise.length).toBeGreaterThan(0);
    const sinceShown = after.now - after.activationStart;
    for (const word of after.rise) {
        // Started when the page was shown, not when it was prerendered…
        expect(word.startTime).toBeGreaterThanOrEqual(after.activationStart - 1);
        // …so it has played for no longer than the page has been on screen.
        expect(word.currentTime).toBeLessThanOrEqual(sinceShown + 20);
    }
    expect(await tab.evaluate('window.__kwWipe')).toBe(true);
});

test('the home opening title waits for the reader and is not used up by a prerender', async ({
    baseURL,
}) => {
    // Longer than the whole opening title, so a title that played out of sight would be over by now.
    const hold = 4500;
    tab = await openTab();
    await tab.goto(new URL('/approach/', baseURL).href);
    await tab.press('[data-kw-head] a.kw-brand');
    await tab.untilWaitingPage('/');
    await pause(hold);

    const before = await tab.evaluateWaiting(STATE);
    expect(before.prerendering).toBe(true);
    expect(before.waitMark).toBe(true);
    expect(before.started).toBe(false);
    expect(before.cover).toBe(true);
    expect(before.opening).toBe(true);
    expect(before.filmSeen).toBeNull();
    expect(before.running).toBe(0);
    expect(before.moved).toBe(0);

    await tab.release();
    await tab.untilTrue(`location.pathname === '/' && document.prerendering === false`);
    const after = await tab.evaluate(STATE);
    expect(after.activationStart).toBeGreaterThan(0);
    expect(after.age).toBeGreaterThan(hold);
    expect(after.waitMark).toBe(false);
    expect(after.started).toBe(true);
    // The title is only now starting: the cover is still up and the "seen once" flag is not set.
    expect(after.cover).toBe(true);
    expect(after.filmSeen).toBeNull();

    // It then plays through, lifts the cover and records that this visit has seen it.
    await tab.untilTrue(
        `!document.querySelector('.cine-pre') && sessionStorage.getItem('kw-film-seen') === '1'`,
        20_000,
    );
    expect(await tab.evaluate(`document.documentElement.classList.contains('cine-opening')`)).toBe(
        false,
    );
});

test('with reduced motion a prerendered page shows its final state at once', async ({
    baseURL,
}) => {
    tab = await openTab({ reducedMotion: true });
    await tab.goto(new URL('/', baseURL).href);
    expect(await tab.evaluate(`matchMedia('(prefers-reduced-motion: reduce)').matches`)).toBe(true);
    await tab.press('.kw-nav a[href="/approach/"]');
    await tab.untilWaitingPage('/approach/');
    await pause(500);
    await tab.release();
    await tab.untilTrue(`location.pathname === '/approach/' && document.prerendering === false`);
    await tab.untilTrue(`document.documentElement.classList.contains('kw-js')`);
    await pause(100);

    const after = await tab.evaluate(STATE);
    expect(after.activationStart).toBeGreaterThan(0);
    expect(after.waitMark).toBe(false);
    expect(after.splitWords).toBe(0);
    expect(after.running).toBe(0);
    const title = await tab.evaluate(`(() => {
        const style = getComputedStyle(document.querySelector('main h1'));
        return { opacity: style.opacity, transform: style.transform };
    })()`);
    expect(title).toEqual({ opacity: '1', transform: 'none' });
});

test('a heavy tool page is fetched ahead but never rendered ahead', async ({ baseURL }) => {
    tab = await openTab();
    await tab.goto(new URL('/workbench/', baseURL).href);
    await tab.press('a[href="/developer/request-trace/"]');
    await pause(HOLD);
    expect(tab.hasWaitingPage()).toBe(false);
    await tab.release();
    await tab.untilTrue(
        `location.pathname === '/developer/request-trace/' && document.readyState === 'complete'`,
    );
    const after = await tab.evaluate(STATE);
    expect(after.activationStart).toBe(0);
    expect(after.waitMark).toBe(false);
    expect(after.started).toBe(true);
});

test('a browser without prerendering opens the page and starts its motion as before', async ({
    baseURL,
}) => {
    const browser = await firefox.launch();
    try {
        const page = await browser.newPage({ baseURL });
        await page.goto('/');
        expect(
            await page.evaluate(() => document.documentElement.hasAttribute('data-kw-wait')),
        ).toBe(false);
        const link = page.locator('.kw-nav a[href="/approach/"]');
        await link.hover();
        await link.click();
        await expect(page).toHaveURL(/\/approach\/$/);
        await expect(page.locator('html')).toHaveClass(/\bkw-js\b/);
        await expect(page.locator('html')).not.toHaveAttribute('data-kw-wait');
        await expect(page.locator('main h1 .kw-w').first()).toBeVisible();
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    } finally {
        await browser.close();
    }
});
