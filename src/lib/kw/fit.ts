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
