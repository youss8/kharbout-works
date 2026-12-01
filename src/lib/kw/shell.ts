/**
 * Header behaviour shared by the Astro and Laravel pages: the theme toggle, the search opener,
 * the shortcut label and the mobile navigation drawer.
 *
 * Listeners sit on the document, so the header keeps working when Livewire swaps the page body.
 */

const THEME_KEY = 'yok-theme';
const COMPACT = '(max-width: 860px)';

function syncThemeButtons(doc: Document): void {
    const pressed = String(doc.documentElement.dataset.theme === 'dark');
    doc.querySelectorAll('[data-theme-toggle]').forEach((button) =>
        button.setAttribute('aria-pressed', pressed),
    );
}

function toggleTheme(doc: Document): void {
    const theme = doc.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    doc.documentElement.dataset.theme = theme;
    try {
        localStorage.setItem(THEME_KEY, theme);
    } catch {
        // The theme still applies to this visit.
    }
    syncThemeButtons(doc);
    window.dispatchEvent(new CustomEvent('yok-theme-change', { detail: { theme } }));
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
        if (target.closest('[data-theme-toggle]')) toggleTheme(doc);
        if (target.closest('[data-ask-open]'))
            window.dispatchEvent(new CustomEvent('yok-open-ask'));

        const menu = drawer();
        if (!menu) return;
        const opener = target.closest<HTMLButtonElement>('[data-menu-open]');
        if (opener && !menu.open) {
            menu.showModal();
            opener.setAttribute('aria-expanded', 'true');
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
