import { fitFontSize } from './pure';

/** Scale the footer name so it spans its container. */
export function initFooterName(doc: Document): void {
    const name = doc.querySelector<HTMLElement>('.kw-footer__name');
    const parent = name?.parentElement;
    if (!name || !parent) return;
    const fit = () => {
        name.style.fontSize = '100px';
        const style = getComputedStyle(parent);
        const available =
            parent.clientWidth -
            (parseFloat(style.paddingInlineStart) || 0) -
            (parseFloat(style.paddingInlineEnd) || 0);
        name.style.fontSize = `${fitFontSize(available, name.getBoundingClientRect().width).toFixed(2)}px`;
    };
    fit();
    void doc.fonts?.ready.then(fit);
    addEventListener('resize', fit, { passive: true });
}

/**
 * The curtain keeps the footer sticky at the bottom while the page slides off it. A footer taller
 * than the viewport would hide its own top that way, so it drops the curtain (kw-footer--tall)
 * until a resize makes it fit again.
 */
export function initFooterCurtain(doc: Document): void {
    const footer = doc.querySelector<HTMLElement>('.kw-footer');
    if (!footer) return;
    // A sticky footer behind an opaque main still participates in the first
    // viewport's layout while its display type is being measured. Activate the
    // curtain only when the final scene approaches, before the footer is seen.
    const lastScene = doc.querySelector('main > .kw-next, main #contact[data-scene]');
    if (lastScene && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            ([entry]) => footer.classList.toggle('kw-footer--near', entry.isIntersecting),
            { rootMargin: '100% 0px' },
        );
        observer.observe(lastScene);
    } else {
        footer.classList.add('kw-footer--near');
    }
    let frame = 0;
    const measure = () => {
        frame = 0;
        footer.classList.toggle('kw-footer--tall', footer.offsetHeight > innerHeight);
    };
    const schedule = () => {
        if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    void doc.fonts?.ready.then(schedule);
    addEventListener('resize', schedule, { passive: true });
}
