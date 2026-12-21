/**
 * Shell behaviour shared by the Astro and Laravel pages: the theme switch, the Toolbox search
 * opener, copy buttons and the navigation fold-out (M35).
 *
 * Listeners sit on the document, so the header keeps working when Livewire swaps the page body.
 */

import { copied, setIcon } from './iconswap';

const MENU = '[data-menu-open]';
const PANEL = '#mobile-nav';

const THEME_KEY = 'yok-theme';
const COMPACT = '(max-width: 1023px)';

function syncThemeButtons(doc: Document): void {
    const pressed = String(doc.documentElement.dataset.theme === 'dark');
    doc.querySelectorAll('[data-theme-toggle]').forEach((button) =>
        button.setAttribute('aria-pressed', pressed),
    );
}

function applyTheme(doc: Document, theme: string): void {
    doc.documentElement.dataset.theme = theme;
    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch {
        // The theme still applies to this visit.
    }
    syncThemeButtons(doc);
    window.dispatchEvent(new CustomEvent('yok-theme-change', { detail: { theme } }));
}

/**
 * M17 theme sweep: the new theme opens as a circle from the switch that was pressed. Browsers
 * without same-document view transitions, and readers who prefer reduced motion, get the change at once.
 */
function toggleTheme(doc: Document, origin: Element | null): void {
    const root = doc.documentElement;
    const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof doc.startViewTransition !== 'function' || !origin) {
        applyTheme(doc, theme);
        return;
    }
    const box = origin.getBoundingClientRect();
    root.style.setProperty('--kw-sweep-x', `${box.left + box.width / 2}px`);
    root.style.setProperty('--kw-sweep-y', `${box.top + box.height / 2}px`);
    // The sweep opens from the switch's rim, so the icon's own turn (M33) is seen whole.
    root.style.setProperty('--kw-sweep-r', `${Math.max(box.width, box.height) / 2 + 3}px`);
    root.classList.add('kw-theming');
    const done = () => root.classList.remove('kw-theming');
    try {
        doc.startViewTransition(() => applyTheme(doc, theme)).finished.then(done, done);
    } catch {
        done();
        applyTheme(doc, theme);
    }
}

/**
 * Copy buttons ([data-copy-text]) put their value on the clipboard and confirm in place: the label
 * is swapped to the confirmation and back two seconds later (M31), in a box that keeps its width,
 * and a button with an icon shows the tick for as long (M33).
 */
function copyFrom(button: HTMLElement): void {
    const value = button.dataset.copyText ?? '';
    void navigator.clipboard?.writeText(value).then(() => copied(button, button.dataset.copied));
}

/** Show the macOS shortcut where Cmd, not Ctrl, opens the search. */
function syncSearchKey(doc: Document): void {
    const key = doc.querySelector('kbd[data-search-key]');
    if (key && /Macintosh|iPhone|iPad/.test(navigator.userAgent)) key.textContent = '⌘ K';
}

export function initShell(doc: Document): void {
    const compact = matchMedia(COMPACT);
    const header = () => doc.querySelector<HTMLElement>('[data-kw-head]');
    const menuOpen = () => header()?.hasAttribute('data-nav-open') ?? false;
    /**
     * M35: the menu button opens the navigation out of itself and closes it again. The state is
     * one attribute on the header, so a header that Livewire renders afresh starts closed.
     */
    const setMenu = (open: boolean, refocus = false) => {
        const head = header();
        const button = head?.querySelector<HTMLButtonElement>(MENU);
        if (!head || !button || menuOpen() === open) return;
        head.toggleAttribute('data-nav-open', open);
        button.setAttribute('aria-expanded', String(open));
        // M33: the three lines give way to the close mark on the same button, and back.
        setIcon(button, open);
        if (!open && refocus) button.focus({ preventScroll: true });
    };
    const sync = () => {
        syncThemeButtons(doc);
        syncSearchKey(doc);
    };

    sync();
    window.addEventListener('yok-theme-change', () => syncThemeButtons(doc));
    // Livewire's wire:navigate renders a fresh header, so its state is synced again.
    doc.addEventListener('livewire:navigated', sync);

    doc.addEventListener('click', (event) => {
        const target = event.target instanceof Element ? event.target : null;
        if (!target) return;
        const themeSwitch = target.closest('[data-theme-toggle]');
        if (themeSwitch) toggleTheme(doc, themeSwitch);
        const copy = target.closest<HTMLElement>('[data-copy-text]');
        if (copy) copyFrom(copy);
        if (target.closest('[data-ask-open]'))
            window.dispatchEvent(new CustomEvent('yok-open-ask'));

        if (target.closest(MENU)) {
            setMenu(!menuOpen());
            return;
        }
        // A link in the panel or a press anywhere else closes it. The theme switch does not: the
        // header stays usable while the navigation is open.
        const inside = target.closest(PANEL);
        if (
            menuOpen() &&
            !target.closest('[data-theme-toggle]') &&
            (!inside || target.closest('a'))
        )
            setMenu(false);
    });

    doc.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menuOpen()) setMenu(false, true);
    });

    // Tabbing out of the open navigation closes it behind the reader.
    doc.addEventListener('focusout', (event) => {
        const to = event.relatedTarget instanceof Element ? event.relatedTarget : null;
        if (menuOpen() && to && !to.closest(`${PANEL}, ${MENU}, [data-theme-toggle]`))
            setMenu(false);
    });

    const onCompactChange = (event: MediaQueryListEvent) => {
        if (!event.matches) setMenu(false);
    };
    // Safari before 14 has only the deprecated addListener.
    if (typeof compact.addEventListener === 'function')
        compact.addEventListener('change', onCompactChange);
    else compact.addListener(onCompactChange);
}
