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

    void import('./film-scenes')
        .then((scenes) => scenes.playFilm(doc, root))
        .catch((error) => {
            // The page reads without its motion; the opening cover must not stay over it.
            console.error('[kw] film failed to start:', error);
            doc.querySelector('.cine-pre')?.remove();
            doc.documentElement.classList.remove('cine-opening', 'cine-arming');
        });
}
