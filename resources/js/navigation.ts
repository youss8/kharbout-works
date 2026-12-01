const themeButton = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
function syncThemeButton() {
    themeButton?.setAttribute(
        'aria-pressed',
        String(document.documentElement.dataset.theme === 'dark'),
    );
}
syncThemeButton();
themeButton?.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    try {
        localStorage.setItem('yok-theme', theme);
    } catch {
        /* The theme still applies to this visit. */
    }
    syncThemeButton();
    window.dispatchEvent(new CustomEvent('yok-theme-change', { detail: { theme } }));
});
window.addEventListener('yok-theme-change', syncThemeButton);
const resourceMenu = document.querySelector<HTMLDetailsElement>('[data-resource-menu]');
document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    if (resourceMenu?.open && !resourceMenu.contains(event.target)) resourceMenu.open = false;
    if (event.target.closest('[data-ask-open]'))
        window.dispatchEvent(new CustomEvent('yok-open-ask'));
});
resourceMenu?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && resourceMenu.open) {
        resourceMenu.open = false;
        resourceMenu.querySelector('summary')?.focus();
    }
});
resourceMenu?.addEventListener('focusout', (event) => {
    if (event.relatedTarget instanceof Node && !resourceMenu.contains(event.relatedTarget))
        resourceMenu.open = false;
});
const key = document.querySelector('[data-search-key]');
if (key && /Macintosh|iPhone|iPad/.test(navigator.userAgent)) key.textContent = '⌘ K';
const drawer = document.querySelector<HTMLDialogElement>('#mobile-nav');
const menuButton = document.querySelector<HTMLButtonElement>('[data-menu-open]');
const compactNavigation = window.matchMedia('(max-width: 860px)');
menuButton?.addEventListener('click', () => {
    if (!drawer || drawer.open) return;
    drawer.showModal();
    menuButton.setAttribute('aria-expanded', 'true');
});
drawer?.addEventListener('click', (event) => {
    if (
        event.target instanceof Element &&
        (event.target === drawer || event.target.closest('[data-menu-close], a[href]'))
    )
        drawer.close();
});
drawer?.addEventListener('close', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    if (compactNavigation.matches) menuButton?.focus({ preventScroll: true });
});
compactNavigation.addEventListener('change', (event) => {
    if (!event.matches && drawer?.open) drawer.close();
    if (event.matches && resourceMenu) resourceMenu.open = false;
});
