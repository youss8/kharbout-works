/** Language for the pages that carry German copy (Home, Work, CV). Storage key: yok-lang. */

export type Lang = 'en' | 'de';

const KEY = 'yok-lang';
let current: Lang = 'en';

/** Swap `data-de` copy in when the page is translated and the reader chose German. */
export function applyLanguage(doc: Document): Lang {
    let lang: Lang = 'en';
    try {
        if (doc.body?.hasAttribute('data-i18n') && localStorage.getItem(KEY) === 'de') lang = 'de';
    } catch {
        // Storage can be blocked. English is the safe default.
    }
    current = lang;
    // The header renders English as pressed; mark the language actually applied.
    doc.querySelectorAll('button[data-lang]').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === lang));
    });
    if (lang === 'de') {
        doc.documentElement.lang = 'de';
        const title = doc.body.dataset.deTitle;
        if (title) doc.title = title;
        doc.querySelectorAll<HTMLElement>('[data-de]').forEach((el) => {
            el.dataset.en = el.innerHTML;
            el.innerHTML = el.dataset.de ?? el.innerHTML;
        });
        doc.querySelectorAll<HTMLElement>('[data-de-label]').forEach((el) => {
            el.setAttribute('aria-label', el.dataset.deLabel ?? '');
        });
    }
    return lang;
}

export function isGerman(): boolean {
    return current === 'de';
}

/** Pick the string for the language applied on this page. */
export function t(en: string, de: string): string {
    return current === 'de' ? de : en;
}

/** A `[data-lang]` button stores the choice and reloads, so the page renders once in that language. */
export function bindLanguageSwitch(doc: Document): void {
    doc.addEventListener('click', (event) => {
        const button = (event.target as Element | null)?.closest<HTMLElement>('[data-lang]');
        if (!button || button.getAttribute('aria-pressed') === 'true') return;
        const lang = button.dataset.lang;
        if (lang !== 'en' && lang !== 'de') return;
        try {
            localStorage.setItem(KEY, lang);
        } catch {
            // Without storage the page reloads in its current language.
        }
        location.reload();
    });
}
