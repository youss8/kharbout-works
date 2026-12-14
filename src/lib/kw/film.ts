/**
 * The home page film (.cine). This entry is small on purpose: it runs on every page, finds nothing
 * on most of them and returns. Only the home page downloads GSAP, Lenis and the scene script.
 */
/**
 * Download the scene script without playing it. A page prerendered on hover calls this while it
 * waits, so the opening title has no download left to do when the reader opens the page.
 * Loading the module starts nothing: playFilm does that, from initFilm, once the page is shown.
 */
export function preloadFilm(doc: Document): void {
    if (doc.querySelector('[data-film]')) void import('./film-scenes').catch(() => undefined);
}

export function initFilm(doc: Document): void {
    const root = doc.querySelector<HTMLElement>('[data-film]');
    if (!root) return;

    // The hero fills the screen under the sticky header, so it needs the header's real height.
    // Set on <html>: the film's root is a Livewire component and would lose an inline style on a round trip.
    const head = doc.querySelector<HTMLElement>('[data-kw-head]');
    const measure = () =>
        doc.documentElement.style.setProperty('--cine-head', `${head?.offsetHeight ?? 0}px`);
    measure();
    addEventListener('resize', measure, { passive: true });

    initCardControls(root);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // The title card is readable before the animation bundle or portrait has arrived.
    if (!location.hash) {
        root.querySelector('.cine-hero')?.classList.add('is-live');
        try {
            if (!sessionStorage.getItem('kw-film-seen')) {
                head?.classList.add('cine-brand-ink');
                sessionStorage.setItem('kw-film-seen', '1');
            }
        } catch {
            // The header works without session storage.
        }
    }

    // Pinning the reel moves sections below it. Realign a direct link once, unless the
    // visitor has already moved on while the scene bundle or fonts were loading.
    const fragment = location.hash;
    const target = [...root.querySelectorAll<HTMLElement>('[data-scene][id]')].find(
        (scene) => '#' + scene.id === fragment,
    );
    const pending = new AbortController();
    if (target) {
        for (const event of ['wheel', 'pointerdown', 'keydown', 'touchstart']) {
            addEventListener(event, () => pending.abort(), {
                passive: true,
                signal: pending.signal,
            });
        }
    }
    void import('./film-scenes')
        .then((scenes) => scenes.playFilm(doc, root))
        .then(() => {
            if (pending.signal.aborted || location.hash !== fragment || !target) return;
            target.scrollIntoView({ behavior: 'instant' });
            target.focus({ preventScroll: true });
        })
        .catch((error) => console.error('[kw] film failed to start:', error))
        .finally(() => pending.abort());
}

/** The native, snapping reel also runs on wide screens when motion is reduced. */
function initCardControls(root: HTMLElement): void {
    const work = root.querySelector('.cine-work');
    const viewport = root.querySelector<HTMLElement>('.cine-work__viewport');
    const number = root.querySelector('[data-cine-work-no]');
    const prev = root.querySelector<HTMLButtonElement>('[data-cine-prev]');
    const next = root.querySelector<HTMLButtonElement>('[data-cine-next]');
    if (!work || !viewport || !number || !prev || !next) return;

    const cards = [...viewport.querySelectorAll<HTMLElement>('.cine-card')];
    const last = cards.length - 1;
    let current = 0;
    let queued = false;
    const update = () => {
        queued = false;
        if (work.classList.contains('is-driven')) return;
        const view = viewport.getBoundingClientRect();
        const middle = view.left + view.width / 2;
        let closest = Infinity;
        cards.forEach((card, i) => {
            const rect = card.getBoundingClientRect();
            const distance = Math.abs(rect.left + rect.width / 2 - middle);
            if (distance < closest) {
                closest = distance;
                current = i;
            }
        });
        // The final card is a link to the case studies, outside the six numbered problems.
        const label = String(Math.min(current + 1, last)).padStart(2, '0');
        if (number.textContent !== label) number.textContent = label;
        prev.setAttribute('aria-disabled', String(current === 0));
        next.setAttribute('aria-disabled', String(current === last));
    };
    const schedule = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(update);
    };
    viewport.addEventListener('scroll', schedule, { passive: true });
    new ResizeObserver(schedule).observe(viewport);
    const move = (step: number) => {
        const card = cards[current + step];
        if (!card) return;
        const frame = viewport.getBoundingClientRect();
        const rect = card.getBoundingClientRect();
        viewport.scrollBy({
            left: rect.left + rect.width / 2 - (frame.left + frame.width / 2),
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        });
    };
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    update();
}
