import { t } from './i18n';

/** The 60-second brief dialog and the reading-time labels. */
export function initBrief(doc: Document): void {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const brief = doc.getElementById('brief');

    if (brief instanceof HTMLDialogElement) {
        doc.addEventListener('click', (event) => {
            const target = event.target as Element | null;
            if (!target) return;
            if (target.closest('[data-open-brief]')) {
                event.preventDefault();
                brief.showModal();
            }
            if (target.closest('[data-close-brief]')) brief.close();
            const go = target.closest('[data-brief-story]');
            if (go) {
                event.preventDefault();
                brief.close();
                const hash = go.getAttribute('href');
                if (hash?.startsWith('#') && hash.length > 1) {
                    doc.getElementById(hash.slice(1))?.scrollIntoView({
                        behavior: reduce ? 'auto' : 'smooth',
                    });
                }
            }
        });
        brief.addEventListener('click', (event) => {
            if (event.target === brief) brief.close();
        });
    }

    doc.querySelectorAll<HTMLElement>('[data-reading-time]').forEach((el) => {
        const selector = el.dataset.readingTime;
        const source =
            (selector && doc.querySelector<HTMLElement>(selector)) ||
            doc.querySelector<HTMLElement>('main');
        if (!source) return;
        const words = (source.innerText || '').trim().split(/\s+/).filter(Boolean).length;
        const mins = Math.max(1, Math.round(words / 220));
        el.textContent = t(`${mins} min read`, `${mins} Min. Lesezeit`);
    });
}
