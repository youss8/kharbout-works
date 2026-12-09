/**
 * Behaviour for the home page and its companions (Proof, Approach): the fitted name, rising
 * headings, the compare slider, the sideways reel (M7) and the tab sets of the deck and playbook.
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

/** M7 reel: while its section is pinned, vertical scroll moves the cards sideways. */
function initReel(doc: Document): void {
    const pinned = matchMedia(
        '(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)',
    );
    const reels = [...doc.querySelectorAll<HTMLElement>('.kw-reel')].flatMap((reel) => {
        const view = reel.querySelector<HTMLElement>('.kw-reel__view');
        const track = reel.querySelector<HTMLElement>('.kw-reel__track');
        const chapters = [...reel.querySelectorAll<HTMLAnchorElement>('[data-chapter]')];
        return view && track
            ? [{ reel, view, track, chapters, cards: [...track.children] as HTMLElement[] }]
            : [];
    });
    if (!reels.length) return;

    const measure = () => {
        for (const { reel, cards } of reels) {
            if (!pinned.matches) {
                reel.style.removeProperty('--dist');
                continue;
            }
            // The first card starts centred, so the travel is the distance between the centres
            // of the first and the last card.
            const first = cards[0];
            const last = cards[cards.length - 1];
            const travel = first && last ? last.offsetLeft - first.offsetLeft : 0;
            reel.style.setProperty('--dist', `${Math.max(0, travel)}px`);
        }
    };
    let ticking = false;
    const mark = (chapters: HTMLAnchorElement[], current: number) =>
        chapters.forEach((link, i) =>
            i === current
                ? link.setAttribute('aria-current', 'true')
                : link.removeAttribute('aria-current'),
        );
    const frame = () => {
        ticking = false;
        for (const { reel, track, cards, chapters } of reels) {
            if (!pinned.matches) {
                cards.forEach((card) => card.setAttribute('data-active', ''));
                // In the swipe carousel the current card is the one nearest the leading edge.
                const edge = track.getBoundingClientRect().left;
                const near = cards.map((card) =>
                    Math.abs(card.getBoundingClientRect().left - edge),
                );
                mark(chapters, near.indexOf(Math.min(...near)));
                continue;
            }
            const rect = reel.getBoundingClientRect();
            const p = clamp(-rect.top / Math.max(1, rect.height - innerHeight));
            reel.style.setProperty('--p', p.toFixed(4));
            const current = Math.round(p * (cards.length - 1));
            cards.forEach((card, i) => card.toggleAttribute('data-active', i === current));
            mark(chapters, current);
        }
    };
    /** Bring card `index` to the reading position: scroll the page when pinned, the track otherwise. */
    const show = (reel: HTMLElement, cards: HTMLElement[], index: number) => {
        if (!pinned.matches) {
            cards[index]?.scrollIntoView({ block: 'nearest', inline: 'start' });
            return;
        }
        const span = reel.offsetHeight - innerHeight;
        const top = reel.getBoundingClientRect().top + scrollY;
        scrollTo({ top: top + (span * index) / Math.max(1, cards.length - 1) });
    };
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(frame);
    };
    const refresh = () => {
        measure();
        frame();
    };
    for (const { reel, track, cards, chapters } of reels) {
        // A card reached with the keyboard is brought to the reading position.
        track.addEventListener('focusin', (event) => {
            if (!pinned.matches || !(event.target instanceof Element)) return;
            const index = cards.findIndex((card) => card.contains(event.target as Element));
            if (index >= 0) show(reel, cards, index);
        });
        chapters.forEach((link, index) =>
            link.addEventListener('click', (event) => {
                event.preventDefault();
                show(reel, cards, index);
            }),
        );
        track.addEventListener('scroll', onScroll, { passive: true });
        // Figure nodes are numbered in reading order, so the figure assembles node by node.
        cards.forEach((card) =>
            card
                .querySelectorAll<HTMLElement>('.kw-fig__row > *')
                .forEach((node, n) => node.style.setProperty('--n', String(n))),
        );
    }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', refresh, { passive: true });
    pinned.addEventListener?.('change', refresh);
    void doc.fonts?.ready.then(refresh);
    refresh();
}

/**
 * Tab sets ([data-tabs]): a tablist whose tabs name their panels with aria-controls. Panels are
 * all visible in the markup, so the content reads without scripts; this hides the inactive ones.
 */
function initTabs(doc: Document): void {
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
            tab.addEventListener('click', () => select(tab));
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
                event.preventDefault();
                select(to, true);
            });
        });
        const current = () =>
            tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') ?? tabs[0];
        select(current());
        addEventListener('resize', () => moveInk(current()), { passive: true });
        void doc.fonts?.ready.then(() => moveInk(current()));
    });
}

export function initHome(doc: Document): void {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    initName(doc);
    initRise(doc, reduce);
    initCompare(doc, reduce);
    initReel(doc);
    initTabs(doc);
}
