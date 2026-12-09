/**
 * Behaviour for the home page and its companions (Proof, Approach): the fitted name, rising
 * headings, the compare slider, the tab sets of the work stage and the proof deck, and the playbook rows.
 * Each part does nothing on pages that do not carry its markup.
 */

import { isLivewireOwned } from './motion';
import { fitFontSize } from './pure';

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * The home name ([data-fit]): from 640px it is sized to span its column on one line, with room
 * for the cursor. --name-w is the distance the cursor travels while it types the name in.
 */
function initName(doc: Document): void {
    const name = doc.querySelector<HTMLElement>('.kw-intro__name[data-fit]');
    const letters = name?.querySelector<HTMLElement>('.kw-intro__letters');
    if (!name || !letters) return;
    const oneLine = matchMedia('(min-width: 640px)');
    const fit = () => {
        name.style.fontSize = '';
        if (oneLine.matches) {
            name.style.fontSize = '100px';
            // 0.13em holds the cursor and its gap, so the pair never wraps or overflows.
            const size = fitFontSize(name.clientWidth, letters.getBoundingClientRect().width + 13);
            name.style.fontSize = `${size.toFixed(2)}px`;
        }
        name.style.setProperty('--name-w', `${letters.getBoundingClientRect().width.toFixed(1)}px`);
    };
    fit();
    void doc.fonts?.ready.then(fit);
    addEventListener('resize', fit, { passive: true });
}

/** Headings marked [data-rise] are split into words, which rise when the heading is reached. */
function initRise(doc: Document, reduce: boolean): void {
    const heads = [...doc.querySelectorAll<HTMLElement>('[data-rise]')].filter(
        (el) => !isLivewireOwned(el),
    );
    for (const el of heads) {
        const words = (el.textContent ?? '').trim().split(/\s+/);
        el.setAttribute('aria-label', words.join(' '));
        el.textContent = '';
        words.forEach((text, i) => {
            const word = doc.createElement('span');
            word.className = 'kw-w';
            word.setAttribute('aria-hidden', 'true');
            const inner = doc.createElement('span');
            inner.textContent = text;
            inner.style.setProperty('--i', String(i));
            word.append(inner);
            el.append(word, i < words.length - 1 ? ' ' : '');
        });
    }
    if (reduce || !('IntersectionObserver' in window)) {
        heads.forEach((el) => el.classList.add('is-in'));
        return;
    }
    const seen: IntersectionObserver = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add('is-in');
                seen.unobserve(entry.target);
            }
        },
        { rootMargin: '0px 0px -12% 0px' },
    );
    heads.forEach((el) => seen.observe(el));
}

/** The compare slider: a range input moves the divider between the legacy and modern panes. */
function initCompare(doc: Document, reduce: boolean): void {
    doc.querySelectorAll<HTMLElement>('[data-compare]').forEach((box) => {
        const range = box.querySelector<HTMLInputElement>('input[type="range"]');
        if (!range) return;
        const set = (value: number) => box.style.setProperty('--pos', `${value}%`);
        range.addEventListener('input', () => set(Number(range.value)));
        set(Number(range.value));
        if (reduce) return;
        // On arrival the divider sweeps in. After that, reading down the first screen modernizes
        // the sheet. Either stops for good once the reader moves the divider themselves.
        const rest = Number(range.value);
        const done = Number(range.min) + 4;
        const start = performance.now() + 1200;
        let live = true;
        let swept = false;
        const stop = () => (live = false);
        range.addEventListener('pointerdown', stop, { once: true });
        range.addEventListener('keydown', stop, { once: true });
        const place = (value: number) => {
            range.value = String(value);
            set(value);
        };
        const fromScroll = () => {
            if (!live || !swept) return;
            const p = clamp(scrollY / (innerHeight * 0.75));
            place(rest - (rest - done) * (1 - Math.pow(1 - p, 2)));
        };
        const step = (now: number) => {
            if (!live) return;
            const t = clamp((now - start) / 1400);
            if (scrollY > 8) {
                swept = true;
                fromScroll();
                return;
            }
            if (t > 0) place(96 - (96 - rest) * (1 - Math.pow(1 - t, 3)));
            if (t < 1) requestAnimationFrame(step);
            else swept = true;
        };
        place(96);
        requestAnimationFrame(step);
        addEventListener('scroll', () => requestAnimationFrame(fromScroll), { passive: true });
    });
}

/**
 * The playbook ([data-accordion]): rows whose heads carry aria-expanded. One row is open at a
 * time. Without this script every row is open, because only scripted pages collapse them.
 */
function initAccordion(doc: Document): void {
    doc.querySelectorAll<HTMLElement>('[data-accordion]').forEach((root) => {
        const heads = [...root.querySelectorAll<HTMLButtonElement>('button[aria-controls]')];
        heads.forEach((head) =>
            head.addEventListener('click', () => {
                const open = head.getAttribute('aria-expanded') === 'true';
                heads.forEach((other) => other.setAttribute('aria-expanded', 'false'));
                head.setAttribute('aria-expanded', String(!open));
            }),
        );
    });
}

/** Number the parts that arrive in sequence: figure nodes (--n) and console lines (--l). */
function initSequences(doc: Document): void {
    doc.querySelectorAll<HTMLElement>('.kw-fig').forEach((fig) =>
        fig
            .querySelectorAll<HTMLElement>('.kw-fig__row > *')
            .forEach((node, n) => node.style.setProperty('--n', String(n))),
    );
    doc.querySelectorAll<HTMLElement>('.kw-console__lines').forEach((list) =>
        [...list.children].forEach((line, l) =>
            (line as HTMLElement).style.setProperty('--l', String(l)),
        ),
    );
}

/**
 * Tab sets ([data-tabs]): a tablist whose tabs name their panels with aria-controls. Panels are
 * all visible in the markup, so the content reads without scripts; this hides the inactive ones.
 */
function initTabs(doc: Document, reduce: boolean): void {
    doc.querySelectorAll<HTMLElement>('[data-tabs]').forEach((root) => {
        const tabs = [...root.querySelectorAll<HTMLElement>('[role="tab"]')];
        if (!tabs.length) return;
        const vertical =
            root.querySelector('[role="tablist"]')?.getAttribute('aria-orientation') === 'vertical';
        const list = root.querySelector<HTMLElement>('.kw-tabs[role="tablist"]');
        const ink = list ? doc.createElement('span') : null;
        if (list && ink) {
            ink.className = 'kw-tabs__ink';
            ink.setAttribute('aria-hidden', 'true');
            list.append(ink);
        }
        const moveInk = (tab: HTMLElement) => {
            if (!ink) return;
            ink.style.setProperty('--ink-x', `${tab.offsetLeft + 12}px`);
            ink.style.setProperty('--ink-w', String(Math.max(0, tab.offsetWidth - 24)));
        };
        // [data-autoplay="ms"]: the set moves to the next tab by itself while it is on screen. It
        // waits while the reader points at it or focuses inside it, and ends for good once they
        // choose a tab or press Pause. It never starts when motion is reduced.
        const every = Number(root.dataset.autoplay ?? 0);
        const toggle = root.querySelector<HTMLButtonElement>('[data-autoplay-toggle]');
        let timer = 0;
        let playing = false;
        let onScreen = false;
        const waiting = () => root.matches(':hover') || root.matches(':focus-within');
        const arm = () => {
            clearTimeout(timer);
            if (!playing || !onScreen) return;
            root.toggleAttribute('data-paused', waiting());
            if (waiting()) return;
            timer = window.setTimeout(() => {
                const now = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
                select(tabs[(now + 1) % tabs.length]);
                arm();
            }, every);
        };
        const stopPlay = () => {
            if (!playing) return;
            playing = false;
            clearTimeout(timer);
            root.removeAttribute('data-playing');
            root.removeAttribute('data-paused');
            if (toggle) toggle.hidden = true;
        };
        const select = (tab: HTMLElement, focus = false) => {
            moveInk(tab);
            for (const other of tabs) {
                const on = other === tab;
                other.setAttribute('aria-selected', String(on));
                other.tabIndex = on ? 0 : -1;
                const panel = doc.getElementById(other.getAttribute('aria-controls') ?? '');
                if (panel) panel.hidden = !on;
            }
            if (focus) tab.focus();
        };
        tabs.forEach((tab, i) => {
            tab.addEventListener('click', () => {
                stopPlay();
                select(tab);
            });
            tab.addEventListener('keydown', (event) => {
                const next = vertical ? 'ArrowDown' : 'ArrowRight';
                const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
                const to =
                    event.key === next
                        ? tabs[(i + 1) % tabs.length]
                        : event.key === prev
                          ? tabs[(i - 1 + tabs.length) % tabs.length]
                          : event.key === 'Home'
                            ? tabs[0]
                            : event.key === 'End'
                              ? tabs[tabs.length - 1]
                              : null;
                if (!to) return;
                stopPlay();
                event.preventDefault();
                select(to, true);
            });
        });
        const current = () =>
            tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') ?? tabs[0];
        select(current());
        if (every > 0 && !reduce && 'IntersectionObserver' in window) {
            playing = true;
            root.setAttribute('data-playing', '');
            root.style.setProperty('--autoplay', `${every}ms`);
            if (toggle) {
                toggle.hidden = false;
                toggle.addEventListener('click', stopPlay);
            }
            for (const type of ['pointerenter', 'pointerleave', 'focusin', 'focusout'])
                root.addEventListener(type, () => requestAnimationFrame(arm));
            new IntersectionObserver(
                ([entry]) => {
                    onScreen = entry?.isIntersecting ?? false;
                    arm();
                },
                { threshold: 0.4 },
            ).observe(root);
        }
        addEventListener('resize', () => moveInk(current()), { passive: true });
        void doc.fonts?.ready.then(() => moveInk(current()));
    });
}

export function initHome(doc: Document): void {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    initName(doc);
    initRise(doc, reduce);
    initCompare(doc, reduce);
    initSequences(doc);
    initTabs(doc, reduce);
    initAccordion(doc);
}
