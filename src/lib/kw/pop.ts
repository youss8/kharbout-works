import { splitFigure } from './pure';

/**
 * M30 number pop-in. A figure marked `data-pop` is set down digit by digit: each digit springs up
 * from the baseline, passes its full size once and settles (motion.css draws it). The number on
 * screen is the true one from its first digit; nothing counts up.
 *
 * `data-pop`           plays once, when the figure is 60% in view
 * `data-pop="lg"`      the same on the softer spring, for a figure at poster size
 * `data-pop="held"`    waits for its page to call `pop()` (a poster taking the stage, a row set down)
 * `data-pop="shown"`   a short pop each time the tab panel it sits in is opened
 * `data-pop="change"`  a short pop for the numbers that changed, each time another script rewrites it;
 *                      words that changed with them rise in beside them (M31)
 *
 * The digits are wrapped only while they move. Once the last one has settled the plain text is put
 * back, so the figure is one number again for a screen reader, for copy and paste and for a test.
 * With reduced motion or without scripts nothing is wrapped or hidden: the markup is the number.
 */

const READY = 'kw-pop-ready';
const IN = 'is-in';

const ready = (doc: Document) => doc.documentElement.classList.contains(READY);

/**
 * Wrap the digits of each number `only` allows in `i.kw-pop__d`, inside one `i.kw-pop__n` a number:
 * that wrapper keeps the digits on one line and in their order on a right-to-left page.
 * Returns how many digits it wrapped.
 */
function draw(
    el: HTMLElement,
    text: string,
    only?: (run: number) => boolean,
    fresh?: (words: number) => boolean,
): number {
    const doc = el.ownerDocument;
    const frag = doc.createDocumentFragment();
    let digit = 0;
    let run = 0;
    let words = 0;
    for (const part of splitFigure(text)) {
        if (!part.number) {
            // Words that changed with the figure rise in beside it (M31); the rest stay still.
            if (fresh?.(words++) && part.text.trim()) {
                const risen = doc.createElement('i');
                risen.className = 'kw-swap__in';
                risen.textContent = part.text;
                frag.append(risen);
            } else frag.append(part.text);
            continue;
        }
        if (only && !only(run++)) {
            frag.append(part.text);
            continue;
        }
        // An `i`, not a `span`: page rules such as `.wk-tally h2 span` must not restyle a digit.
        const number = doc.createElement('i');
        number.className = 'kw-pop__n';
        for (const ch of part.text) {
            const d = doc.createElement('i');
            d.className = 'kw-pop__d';
            d.style.setProperty('--d', String(digit++));
            d.textContent = ch;
            number.append(d);
        }
        frag.append(number);
    }
    el.replaceChildren(frag);
    return digit;
}

/** Put the plain text back once every digit has settled, unless something else rewrote the figure. */
function settle(el: HTMLElement, text: string): void {
    const done = () => {
        if (el.isConnected && el.textContent === text && el.querySelector('.kw-pop__d'))
            el.textContent = text;
    };
    // Reading the animations flushes style, so the digits just added are already running. A browser
    // without the spring's `linear()` easing runs none, and the number simply stands.
    const running = el.getAnimations?.({ subtree: true }) ?? [];
    if (!running.length) return done();
    void Promise.allSettled(running.map((animation) => animation.finished)).then(done);
}

/**
 * Set a figure down now. A figure plays once; `again` replays one that has already landed.
 * Does nothing with reduced motion, where the figure was never hidden.
 */
export function pop(el: HTMLElement, again = false): void {
    if (!ready(el.ownerDocument) || (el.classList.contains(IN) && !again)) return;
    const text = el.textContent ?? '';
    el.classList.add(IN);
    if (draw(el, text)) settle(el, text);
}

let seen: IntersectionObserver | undefined;

/** Set a figure down the first time most of it is on screen. */
export function popWhenSeen(el: HTMLElement): void {
    if (!ready(el.ownerDocument) || el.classList.contains(IN)) return;
    if (!('IntersectionObserver' in window)) return pop(el);
    seen ??= new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                seen?.unobserve(entry.target);
                pop(entry.target as HTMLElement);
            }
        },
        { threshold: 0.6 },
    );
    seen.observe(el);
}

/** `data-pop="change"`: when another script rewrites the figure, pop the numbers that changed. */
function watchChanges(el: HTMLElement): void {
    const runs = (text: string, number: boolean) =>
        splitFigure(text)
            .filter((part) => part.number === number)
            .map((part) => part.text);
    const numbers = (text: string) => runs(text, true);
    let before = numbers(el.textContent ?? '');
    let wordsBefore = runs(el.textContent ?? '', false);
    const watch = { childList: true, characterData: true, subtree: true };
    const observer = new MutationObserver(() => {
        const text = el.textContent ?? '';
        const now = numbers(text);
        const changed = (run: number) => now[run] !== before[run];
        // Our own rewrite must not call us back. It happens in this same microtask, before the
        // browser reports the change, so a live region announces the new text once.
        observer.disconnect();
        const wordsNow = runs(text, false);
        if (now.some((_, run) => changed(run)))
            draw(el, text, changed, (words) => wordsNow[words] !== wordsBefore[words]);
        before = now;
        wordsBefore = wordsNow;
        observer.observe(el, watch);
    });
    observer.observe(el, watch);
}

/** `data-pop="shown"`: replay the figures of a tab panel each time the panel is opened. */
function watchPanels(figures: HTMLElement[]): void {
    const byPanel = new Map<HTMLElement, HTMLElement[]>();
    for (const el of figures) {
        const panel = el.closest<HTMLElement>('[role="tabpanel"]');
        if (panel) byPanel.set(panel, [...(byPanel.get(panel) ?? []), el]);
    }
    for (const [panel, own] of byPanel) {
        let open = !panel.hidden;
        new MutationObserver(() => {
            if (panel.hidden === !open) return;
            open = !panel.hidden;
            if (open) own.forEach((el) => pop(el, true));
        }).observe(panel, { attributes: true, attributeFilter: ['hidden'] });
    }
}

export function initPop(doc: Document): void {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const figures = [...doc.querySelectorAll<HTMLElement>('[data-pop]')];
    if (!figures.length) return;
    // From here motion.css holds a figure unseen until it is set down.
    doc.documentElement.classList.add(READY);
    const of = (mode: string) => figures.filter((el) => el.dataset.pop === mode);
    [...of(''), ...of('lg')].forEach(popWhenSeen);
    of('change').forEach(watchChanges);
    watchPanels(of('shown'));
}
