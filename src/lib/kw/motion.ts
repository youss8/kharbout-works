import { parseLineRanges } from './pure';

/**
 * True when Livewire renders this element and nothing between it and the component root opts out.
 * Livewire morphs those subtrees, so scripts must not split or wrap their text.
 */
export function isLivewireOwned(el: Element): boolean {
    for (let node: Element | null = el; node; node = node.parentElement) {
        if (node.hasAttribute('wire:ignore')) return false;
        if (node.hasAttribute('wire:id')) return true;
    }
    return false;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

const REVEAL =
    '.kw-footer__name, .kw-screen, .kw-sechead, .kw-cards > *, .kw-door, .kw-facts > div, .kw-principles > li, .kw-callout, .kw-contact, .kw-split, .kw-race, .kw-table, .kw-reader, .kw-doc > section';
const REVEAL_EXCLUDE =
    '.kw-stack-cards, .kw-pin, .kw-palette, .kw-notes, .kw-header, .kw-hero2, [data-no-reveal]';

function clearViewTransitionNames(doc: Document): void {
    doc.querySelectorAll<HTMLElement>('[style*="view-transition-name"]').forEach((el) => {
        el.style.viewTransitionName = '';
    });
}

/** M2: the page title morphs when the reader arrived through a card link. Returns the h1 and the morph flag. */
function initTitleMorph(doc: Document, main: Element | null) {
    let morphing = false;
    try {
        morphing = sessionStorage.getItem('kw-morph') === '1';
        sessionStorage.removeItem('kw-morph');
    } catch {
        // Without session storage the morph is simply skipped.
    }
    const title = main?.querySelector<HTMLElement>('h1') ?? null;
    if (morphing && title) {
        title.style.viewTransitionName = 'kw-title';
        setTimeout(() => (title.style.viewTransitionName = ''), 1200);
    }
    doc.addEventListener('click', (event) => {
        const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('.kw-card__link');
        if (!link || event.metaKey || event.ctrlKey || event.shiftKey || link.target === '_blank')
            return;
        const href = link.getAttribute('href') ?? '';
        if (!href || href.startsWith('#')) return;
        clearViewTransitionNames(doc);
        (link.closest<HTMLElement>('.kw-card__title') ?? link).style.viewTransitionName =
            'kw-title';
        try {
            sessionStorage.setItem('kw-morph', '1');
        } catch {
            // The morph is a nicety.
        }
    });
    addEventListener('pageshow', (event) => {
        if (event.persisted) {
            doc.querySelectorAll<HTMLElement>('.kw-card__title, .kw-card__link').forEach((el) => {
                el.style.viewTransitionName = '';
            });
        }
    });
    return { title, morphing };
}

/** M3: wrap words so the headline can rise, keeping inline elements such as .kw-mark. */
function splitHeadlines(doc: Document, title: HTMLElement | null, morphing: boolean): void {
    const candidates = new Set<HTMLElement>(doc.querySelectorAll<HTMLElement>('[data-split]'));
    if (title) candidates.add(title);
    for (const el of candidates) {
        if ((morphing && el === title) || isLivewireOwned(el)) continue;
        let i = 0;
        const walk = (node: Node) => {
            for (const child of [...node.childNodes]) {
                if (child.nodeType === Node.TEXT_NODE) {
                    const frag = doc.createDocumentFragment();
                    for (const part of (child.textContent ?? '').split(/(\s+)/)) {
                        if (!part) continue;
                        if (/^\s+$/.test(part)) {
                            frag.append(part);
                            continue;
                        }
                        const word = doc.createElement('span');
                        word.className = 'kw-w';
                        const inner = doc.createElement('span');
                        inner.textContent = part;
                        inner.style.setProperty('--i', String(i++));
                        word.append(inner);
                        frag.append(word);
                    }
                    child.parentNode?.replaceChild(frag, child);
                } else if (child.nodeType === Node.ELEMENT_NODE) {
                    walk(child);
                }
            }
        };
        walk(el);
        el.classList.add('kw-split-ready');
        el.querySelectorAll<HTMLElement>('.kw-mark[data-draw]').forEach((m) => {
            m.dataset.delay = String(i * 55 + 700);
        });
    }
}

/**
 * The highlighter draws a `.kw-mark[data-draw]` once it is in view. components.css holds the mark
 * undrawn under html.kw-js until `data-draw="on"`; a split headline sets `data-delay` so the mark
 * waits for its words to rise.
 */
function initMarks(doc: Document, reduce: boolean): void {
    const marks = [...doc.querySelectorAll<HTMLElement>('.kw-mark[data-draw]')];
    if (reduce || !('IntersectionObserver' in window)) {
        marks.forEach((mark) => (mark.dataset.draw = 'on'));
        return;
    }
    const observer: IntersectionObserver = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                const mark = entry.target as HTMLElement;
                observer.unobserve(mark);
                setTimeout(() => (mark.dataset.draw = 'on'), Number(mark.dataset.delay) || 250);
            }
        },
        { threshold: 0.6 },
    );
    marks.forEach((mark) => observer.observe(mark));
}

function countUp(el: HTMLElement, reduce: boolean): void {
    const raw = el.dataset.count ?? '';
    const target = parseFloat(raw);
    if (reduce || Number.isNaN(target)) return;
    const decimals = (raw.split('.')[1] ?? '').length;
    const prefix = el.dataset.prefix ?? '';
    const suffix = el.dataset.suffix ?? '';
    const t0 = performance.now();
    const step = (now: number) => {
        const k = clamp((now - t0) / 1400);
        const eased = 1 - Math.pow(2, -10 * k);
        el.textContent = prefix + (target * (k === 1 ? 1 : eased)).toFixed(decimals) + suffix;
        if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

/** M4 reveal on reading and M10 count-up. */
function initReveal(doc: Document, reduce: boolean): void {
    const targets = [...doc.querySelectorAll<HTMLElement>(REVEAL)].filter(
        (el) => !el.closest(REVEAL_EXCLUDE) && !el.parentElement?.closest('.kw-reveal'),
    );
    for (const el of targets) {
        el.classList.add('kw-reveal');
        const siblings = [...(el.parentElement?.children ?? [])].filter((c) => c.matches(REVEAL));
        if (siblings.length > 1) el.style.setProperty('--i', String(siblings.indexOf(el) % 6));
    }
    if (reduce || !('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-in'));
        return;
    }
    const reveal = (observer: IntersectionObserver) => (entries: IntersectionObserverEntry[]) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
        }
    };
    const body: IntersectionObserver = new IntersectionObserver((e) => reveal(body)(e), {
        threshold: 0,
        rootMargin: '0px 0px -10% 0px',
    });
    // The footer name sits at the very bottom of the page, so it can never cross the -10% line.
    const tail: IntersectionObserver = new IntersectionObserver((e) => reveal(tail)(e), {
        threshold: 0.2,
    });
    for (const el of targets) (el.classList.contains('kw-footer__name') ? tail : body).observe(el);

    const counters: IntersectionObserver = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                countUp(entry.target as HTMLElement, reduce);
                counters.unobserve(entry.target);
            }
        },
        { threshold: 0.6 },
    );
    // Alpine components (the Vault kits) own their data-count values; leave those alone.
    doc.querySelectorAll<HTMLElement>(
        '[data-count]:not([x-data] [data-count]):not([x-data])',
    ).forEach((el) => counters.observe(el));
}

/** M11 progress bar and quiet header, plus M5 pins, M6 stacks and M7 journeys measured on scroll. */
function initScroll(doc: Document, reduce: boolean): void {
    const bar = doc.createElement('div');
    bar.className = 'kw-progress';
    bar.setAttribute('aria-hidden', 'true');
    doc.body.prepend(bar);

    const head = doc.querySelector<HTMLElement>('[data-kw-head]');
    head?.addEventListener('focusin', () => head.removeAttribute('data-hidden'));
    let lastY = scrollY;

    const wide = matchMedia('(min-width: 1024px) and (min-height: 640px)');
    const pins = [...doc.querySelectorAll<HTMLElement>('.kw-pin')];
    const stacks = [...doc.querySelectorAll<HTMLElement>('.kw-stack-cards')];
    stacks.forEach((stack) =>
        [...stack.children].forEach((c, i) =>
            (c as HTMLElement).style.setProperty('--i', String(i)),
        ),
    );
    const journeys = [...doc.querySelectorAll<HTMLElement>('.kw-journey')].flatMap((j) => {
        const view = j.querySelector<HTMLElement>('.kw-journey__view');
        const track = j.querySelector<HTMLElement>('.kw-journey__track');
        if (!view || !track) return [];
        j.style.setProperty('--stops', String(track.children.length));
        return [{ j, view, track }];
    });
    const measure = () => {
        // A pin taller than the viewport sticks where its bottom meets the viewport's, so the
        // reader scrolls through all of it before the sheet slides over. top: 0 would hide the rest.
        pins.forEach((pin) => {
            pin.style.top = wide.matches ? `${Math.min(0, innerHeight - pin.offsetHeight)}px` : '';
        });
        journeys.forEach(({ j, view, track }) => {
            track.style.transform = 'none';
            j.style.setProperty('--dist', `${Math.max(0, track.scrollWidth - view.clientWidth)}px`);
            track.style.transform = '';
        });
    };

    const quietHeader = (y: number) => {
        if (!head) return;
        const menuOpen = head.querySelector('[aria-expanded="true"]') !== null;
        const focusInside = head.matches(':focus-within');
        if (y > lastY + 6 && y > 240 && !menuOpen && !focusInside && !reduce) {
            head.setAttribute('data-hidden', '');
        } else if (y < lastY - 6 || y < 120) {
            head.removeAttribute('data-hidden');
        }
        head.toggleAttribute('data-scrolled', y > 8);
    };

    let ticking = false;
    const frame = () => {
        ticking = false;
        const y = scrollY;
        const max = doc.documentElement.scrollHeight - innerHeight;
        bar.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : '0');
        quietHeader(y);
        lastY = y;
        if (reduce) return;
        const isWide = wide.matches;
        for (const pin of pins) {
            const sheet = pin.nextElementSibling;
            if (!sheet || !isWide) {
                pin.style.setProperty('--cover', '0');
                continue;
            }
            pin.style.setProperty(
                '--cover',
                clamp(1 - sheet.getBoundingClientRect().top / innerHeight).toFixed(3),
            );
        }
        for (const stack of stacks) {
            const cards = [...stack.children] as HTMLElement[];
            cards.forEach((card, i) => {
                const next = cards[i + 1];
                if (!next || !isWide) {
                    card.style.setProperty('--cover', '0');
                    return;
                }
                const gap = next.getBoundingClientRect().top - card.getBoundingClientRect().top;
                card.style.setProperty('--cover', clamp(1 - gap / card.offsetHeight).toFixed(3));
            });
        }
        for (const { j } of journeys) {
            const rect = j.getBoundingClientRect();
            const p = clamp(-rect.top / Math.max(1, rect.height - innerHeight));
            j.style.setProperty('--p', p.toFixed(4));
            const stops = j.querySelectorAll('.kw-journey__stop');
            const reached = Math.round(p * (stops.length - 1));
            stops.forEach((stop, i) => stop.toggleAttribute('data-reached', i <= reached));
        }
    };
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(frame);
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener(
        'resize',
        () => {
            measure();
            onScroll();
        },
        { passive: true },
    );
    void doc.fonts?.ready.then(() => {
        measure();
        onScroll();
    });
    measure();
    frame();
}

/** M8 scrollytelling code: the active step lights its lines and scrolls the code to them. */
function initStories(doc: Document, reduce: boolean): void {
    doc.querySelectorAll<HTMLElement>('.kw-story').forEach((story) => {
        const steps = [...story.querySelectorAll<HTMLElement>('.kw-story__step')];
        if (!steps.length) return;
        const pre = story.querySelector<HTMLElement>('.kw-story__code pre');
        const lines = [...story.querySelectorAll<HTMLElement>('.kw-code__line')];
        const activate = (step: HTMLElement) => {
            steps.forEach((s) => s.classList.toggle('is-active', s === step));
            story.dataset.active = String(steps.indexOf(step));
            const want = parseLineRanges(step.dataset.lines ?? '');
            let first: HTMLElement | null = null;
            for (const line of lines) {
                const hit = want.has(Number(line.dataset.line));
                line.classList.toggle('kw-code__line--hit', hit);
                if (hit && !first) first = line;
            }
            if (first && pre) {
                pre.scrollTo({
                    top: Math.max(0, first.offsetTop - pre.clientHeight * 0.25),
                    behavior: reduce ? 'auto' : 'smooth',
                });
            }
        };
        if (!('IntersectionObserver' in window)) {
            activate(steps[0]);
            return;
        }
        const io = new IntersectionObserver(
            (entries) => {
                for (const entry of entries)
                    if (entry.isIntersecting) activate(entry.target as HTMLElement);
            },
            { rootMargin: '-42% 0px -42% 0px' },
        );
        steps.forEach((s) => io.observe(s));
        activate(steps[0]);
    });
}

/** M9: the spotlight border follows the pointer on cards and doors. */
function initSpotlight(doc: Document): void {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let pending: PointerEvent | null = null;
    doc.addEventListener(
        'pointermove',
        (event) => {
            pending = event;
            requestAnimationFrame(() => {
                if (!pending) return;
                const target = pending.target instanceof Element ? pending.target : null;
                const card = target?.closest<HTMLElement>('.kw-card, .kw-door');
                if (card) {
                    const rect = card.getBoundingClientRect();
                    card.style.setProperty('--mx', `${pending.clientX - rect.left}px`);
                    card.style.setProperty('--my', `${pending.clientY - rect.top}px`);
                }
                pending = null;
            });
        },
        { passive: true },
    );
}

/** M2 to M12 and M15 of the Marked Up motion set. Every hidden state is scoped under html.kw-js. */
export function initMotion(doc: Document): void {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const main = doc.querySelector('main');
    doc.body.classList.add('kw-curtain');

    const { title, morphing } = initTitleMorph(doc, main);
    if (!reduce) splitHeadlines(doc, title, morphing);
    initMarks(doc, reduce);

    // Page header details follow the headline in.
    doc.querySelectorAll<HTMLElement>('main .kw-pagehead > :not(h1)').forEach((el, i) => {
        if (el.hasAttribute('data-enter')) return;
        el.setAttribute('data-enter', '');
        el.style.setProperty('--d', String(i === 0 ? 0 : 300 + i * 90));
    });

    initReveal(doc, reduce);
    initScroll(doc, reduce);
    initStories(doc, reduce);
    initSpotlight(doc);
}
