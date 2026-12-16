/**
 * Shell behaviour shared by the Astro and Laravel pages: the theme switch, the Toolbox search
 * opener, copy buttons and the mobile navigation drawer.
 *
 * Listeners sit on the document, so the header keeps working when Livewire swaps the page body.
 */

import { copied, setIcon } from './iconswap';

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
    const drawer = () => doc.querySelector<HTMLDialogElement>('dialog#mobile-nav');
    const menuButton = () => doc.querySelector<HTMLButtonElement>('[data-menu-open]');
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

        const menu = drawer();
        if (!menu) return;
        const opener = target.closest<HTMLButtonElement>('[data-menu-open]');
        if (opener && !menu.open) {
            menu.showModal();
            opener.setAttribute('aria-expanded', 'true');
            // M33: the close button stands on the menu button's spot and opens showing its three
            // lines, which give way to the close mark as the drawer arrives.
            const close = menu.querySelector('[data-menu-close]');
            close?.getBoundingClientRect();
            setIcon(close, true);
            setIcon(opener, true);
            return;
        }
        // A click on the backdrop targets the dialog itself; links and the close button also close it.
        const closes =
            target === menu ||
            (menu.contains(target) && target.closest('[data-menu-close], a[href]'));
        if (menu.open && closes) menu.close();
    });

    // Escape, a link or the close button: `close` does not bubble, so listen while it travels down.
    doc.addEventListener(
        'close',
        (event) => {
            if (event.target !== drawer()) return;
            const button = menuButton();
            button?.setAttribute('aria-expanded', 'false');
            // The close mark turns back into the three lines on the button under it.
            setIcon(button, false);
            setIcon(drawer()?.querySelector('[data-menu-close]'), false);
            if (compact.matches) button?.focus({ preventScroll: true });
        },
        true,
    );

    const onCompactChange = (event: MediaQueryListEvent) => {
        const menu = drawer();
        if (!event.matches && menu?.open) menu.close();
    };
    // Safari before 14 has only the deprecated addListener.
    if (typeof compact.addEventListener === 'function')
        compact.addEventListener('change', onCompactChange);
    else compact.addListener(onCompactChange);
}
