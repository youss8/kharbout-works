import { Alpine, Livewire } from '../../vendor/livewire/livewire/dist/livewire.esm.js';
import '../../src/styles/kw/fonts.css';
import home from '../../src/data/portfolio-home.json';
import { initKw } from '../../src/lib/kw';
import registerAsk from '../../src/components/layout/ask-palette';
import '../css/workbench.css';

registerAsk(Alpine);

Alpine.data('workbenchNavigation', () => ({
    open: false,
    dark: document.documentElement.dataset.theme === 'dark',
    toggleTheme() {
        this.dark = !this.dark;
        const theme = this.dark ? 'dark' : 'light';
        document.documentElement.dataset.theme = theme;
        try {
            localStorage.setItem('yok-theme', theme);
        } catch {
            // The preference still applies to this page when storage is unavailable.
        }
        window.dispatchEvent(new CustomEvent('yok-theme-change'));
    },
}));

Alpine.data('systemExplorer', () => ({
    tabs(): HTMLAnchorElement[] {
        return Array.from(this.$root.querySelectorAll('[data-system-tab]'));
    },
    syncSystem() {
        const hash = window.location.hash;
        const tabs = this.tabs();
        const tab =
            !hash || hash === '#architecture' ? tabs[0] : tabs.find((item) => item.hash === hash);
        const system = tab?.dataset.system;
        if (system && this.$wire.system !== system) void this.$wire.selectSystem(system);
    },
    activateSystem(tab: HTMLAnchorElement) {
        if (tab.hash !== window.location.hash) history.pushState(history.state, '', tab.hash);
        this.syncSystem();
    },
    navigateTabs(event: KeyboardEvent) {
        const tabs = this.tabs();
        const index = tabs.indexOf(event.target as HTMLAnchorElement);
        if (index < 0) return;

        const direction = getComputedStyle(this.$root).direction === 'rtl' ? -1 : 1;
        const next = {
            ArrowLeft: (index - direction + tabs.length) % tabs.length,
            ArrowRight: (index + direction + tabs.length) % tabs.length,
            ArrowUp: (index - 1 + tabs.length) % tabs.length,
            ArrowDown: (index + 1) % tabs.length,
            Home: 0,
            End: tabs.length - 1,
            ' ': index,
        }[event.key];
        if (next === undefined) return;

        event.preventDefault();
        tabs[next].focus();
        this.activateSystem(tabs[next]);
    },
}));

Livewire.start();
initKw({ email: home.email });
