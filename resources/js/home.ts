function enhanceReadings(specimen: HTMLElement, signal: AbortSignal) {
    const display = specimen.querySelector<HTMLElement>('[data-display]')!;
    const label = specimen.querySelector<HTMLElement>('[data-dial-label]')!;
    const result = specimen.querySelector<HTMLOutputElement>('output')!;
    const initialLabel = label.textContent;
    const physicalParts = specimen.querySelectorAll<HTMLElement>('[data-physical-part]');
    const rows = Array.from(specimen.querySelectorAll<HTMLElement>('[data-sample-row]'));

    const buttons = rows.map((row) => {
        const existing = row.querySelector('button');
        if (existing) return existing;

        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-pressed', String(row.dataset.sampleRow === '-1'));
        button.append(...row.childNodes);
        row.append(button);
        return button;
    });

    for (const [index, row] of rows.entries()) {
        buttons[index]!.addEventListener(
            'click',
            () => {
                const selectedRow = row.dataset.sampleRow;
                for (const [position, button] of buttons.entries()) {
                    button.setAttribute('aria-pressed', String(position === index));
                }
                for (const part of physicalParts) {
                    const selected = part.dataset.physicalPart === selectedRow;
                    part.toggleAttribute('data-muted', selectedRow !== '-1' && !selected);
                    part.toggleAttribute('data-highlight', selected);
                }
                display.textContent = row.dataset.value ?? '';
                label.textContent = selectedRow === '-1' ? initialLabel : (row.dataset.name ?? '');
                result.hidden = false;
                result.value = [row.dataset.name, row.dataset.value, row.dataset.info].join(' · ');
                if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
                    display.animate(
                        [
                            { opacity: 0.45, translate: '0 3px' },
                            { opacity: 1, translate: '0 0' },
                        ],
                        { duration: 230 },
                    );
                }
            },
            { signal },
        );
    }
}

class SystemExplorer extends HTMLElement {
    private cleanup?: AbortController;

    connectedCallback() {
        if (this.cleanup) return;
        this.cleanup = new AbortController();
        const { signal } = this.cleanup;
        const list = this.querySelector<HTMLElement>('[data-system-navigation]')!;
        const tabs = Array.from(list.querySelectorAll<HTMLAnchorElement>('[data-system-tab]'));
        const panels = Array.from(this.querySelectorAll<HTMLElement>('[data-system-panel]'));

        const activate = (index: number, focus = false) => {
            for (const [position, tab] of tabs.entries()) {
                const selected = position === index;
                const panel = panels[position]!;
                tab.setAttribute('aria-selected', String(selected));
                tab.tabIndex = selected ? 0 : -1;
                panel.hidden = !selected;
                if (!selected) panel.querySelector('details')?.removeAttribute('open');
            }
            if (focus) tabs[index]!.focus();
        };

        const choose = (index: number, focus = false) => {
            const target = tabs[index]!.hash;
            if (target !== location.hash) history.pushState(history.state, '', target);
            activate(index, focus);
        };

        list.setAttribute('role', 'tablist');
        for (const [index, tab] of tabs.entries()) {
            const panel = panels[index]!;
            tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-controls', panel.id);
            panel.setAttribute('role', 'tabpanel');
            panel.tabIndex = 0;
            tab.addEventListener(
                'click',
                (event) => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                    event.preventDefault();
                    choose(index);
                },
                { signal },
            );
            tab.addEventListener(
                'keydown',
                (event) => {
                    const direction = getComputedStyle(list).direction === 'rtl' ? -1 : 1;
                    const steps: Record<string, number> = {
                        ArrowRight: direction,
                        ArrowLeft: -direction,
                        ArrowDown: 1,
                        ArrowUp: -1,
                    };
                    let next = index;
                    if (event.key in steps)
                        next = (index + steps[event.key]! + tabs.length) % tabs.length;
                    else if (event.key === 'Home') next = 0;
                    else if (event.key === 'End') next = tabs.length - 1;
                    else if (event.key !== ' ') return;
                    event.preventDefault();
                    choose(next, true);
                },
                { signal },
            );
        }

        const followHash = () => {
            const selected = panels.findIndex((panel) => '#' + panel.id === location.hash);
            if (selected !== -1) activate(selected);
            else if (!location.hash || location.hash === '#architecture') activate(0);
        };

        for (const specimen of this.querySelectorAll<HTMLElement>('[data-specimen]')) {
            enhanceReadings(specimen, signal);
        }
        activate(0);
        followHash();
        window.addEventListener('hashchange', followHash, { signal });
        this.setAttribute('data-enhanced', '');
    }

    disconnectedCallback() {
        this.cleanup?.abort();
        this.cleanup = undefined;
    }
}

if (!customElements.get('system-explorer'))
    customElements.define('system-explorer', SystemExplorer);
