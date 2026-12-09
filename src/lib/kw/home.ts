/**
 * Behaviour for the home page and its companions (Proof, Approach): the compare slider, the
 * sideways reel (M7) and the tab sets used by the deck and the playbook.
 * Each part does nothing on pages that do not carry its markup.
 */

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/** The compare slider: a range input moves the divider between the legacy and modern panes. */
function initCompare(doc: Document, reduce: boolean): void {
    doc.querySelectorAll<HTMLElement>('[data-compare]').forEach((box) => {
        const range = box.querySelector<HTMLInputElement>('input[type="range"]');
        if (!range) return;
        const set = (value: number) => box.style.setProperty('--pos', `${value}%`);
        range.addEventListener('input', () => set(Number(range.value)));
        set(Number(range.value));
        if (reduce) return;
        // One short sweep on arrival shows that the divider moves. Any input from the reader ends it.
        const rest = Number(range.value);
        const start = performance.now() + 900;
        let live = true;
        const stop = () => (live = false);
        range.addEventListener('pointerdown', stop, { once: true });
        range.addEventListener('keydown', stop, { once: true });
        const step = (now: number) => {
            if (!live) return;
            const t = clamp((now - start) / 1600);
            if (t > 0) {
                const eased = 1 - Math.pow(1 - t, 3);
                const value = 92 - (92 - rest) * eased;
                range.value = String(value);
                set(value);
            }
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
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
        return view && track
            ? [{ reel, view, track, cards: [...track.children] as HTMLElement[] }]
            : [];
    });
    if (!reels.length) return;

    const measure = () => {
        for (const { reel, view, track } of reels) {
            if (!pinned.matches) {
                reel.style.removeProperty('--dist');
                continue;
            }
            track.style.transform = 'none';
            reel.style.setProperty(
                '--dist',
                `${Math.max(0, track.scrollWidth - view.clientWidth)}px`,
            );
            track.style.transform = '';
        }
    };
    let ticking = false;
    const frame = () => {
        ticking = false;
        for (const { reel, cards } of reels) {
            if (!pinned.matches) {
                cards.forEach((card) => card.setAttribute('data-active', ''));
                continue;
            }
            const rect = reel.getBoundingClientRect();
            const p = clamp(-rect.top / Math.max(1, rect.height - innerHeight));
            reel.style.setProperty('--p', p.toFixed(4));
            const current = Math.round(p * (cards.length - 1));
            cards.forEach((card, i) => card.toggleAttribute('data-active', i === current));
        }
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
    // A card reached with the keyboard is brought to the front by scrolling the page to its position.
    for (const { reel, cards } of reels) {
        reel.addEventListener('focusin', (event) => {
            if (!pinned.matches || !(event.target instanceof Element)) return;
            const index = cards.findIndex((card) => card.contains(event.target as Element));
            if (index < 0) return;
            const span = reel.offsetHeight - innerHeight;
            const top = reel.getBoundingClientRect().top + scrollY;
            scrollTo({ top: top + (span * index) / Math.max(1, cards.length - 1) });
        });
        cards.forEach((card) =>
            card
                .querySelectorAll<HTMLElement>('.kw-fig__row')
                .forEach((row, r) => row.style.setProperty('--r', String(r))),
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
        const select = (tab: HTMLElement, focus = false) => {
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
        select(tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') ?? tabs[0]);
    });
}

export function initHome(doc: Document): void {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    initCompare(doc, reduce);
    initReel(doc);
    initTabs(doc);
}
