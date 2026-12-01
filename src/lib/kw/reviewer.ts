import { isGerman, t } from './i18n';
import { isLivewireOwned } from './motion';
import {
    findNormalizedRange,
    normalizePage,
    notesToText,
    shouldCaptureSelection,
    type Mark,
} from './pure';

const MARKS_KEY = 'yok-marks';
const COACHED_KEY = 'yok-coached';
const FIELD =
    'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], .cm-editor, .monaco-editor';
const EDITABLE = `${FIELD}, .kw-dock, .kw-notes`;
const NS = 'http://www.w3.org/2000/svg';

function isMark(value: unknown): value is Mark {
    if (typeof value !== 'object' || value === null) return false;
    const m = value as Record<string, unknown>;
    return ['id', 'page', 'pageName', 'text', 'at'].every((k) => typeof m[k] === 'string');
}

function readMarks(): Mark[] {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(MARKS_KEY) ?? '[]');
        return Array.isArray(parsed) ? parsed.filter(isMark) : [];
    } catch {
        return [];
    }
}

function writeMarks(list: Mark[]): void {
    try {
        localStorage.setItem(MARKS_KEY, JSON.stringify(list));
    } catch {
        // Marks stay on the page for this visit.
    }
}

function wasCoached(): boolean {
    try {
        return localStorage.getItem(COACHED_KEY) !== null;
    } catch {
        return true;
    }
}

function setCoached(): void {
    try {
        localStorage.setItem(COACHED_KEY, 'true');
    } catch {
        // The hint may show again next visit.
    }
}

function elementOf(node: Node): Element | null {
    return node.nodeType === Node.ELEMENT_NODE ? (node as Element) : node.parentElement;
}

/** Text the highlighter may wrap: not editable, not Livewire-rendered, not already marked. */
function isMarkable(node: Node): boolean {
    const el = elementOf(node);
    return !!el && !el.closest(EDITABLE) && !el.closest('.kw-mark--reader') && !isLivewireOwned(el);
}

function toast(doc: Document, message: string): void {
    const el = doc.createElement('div');
    el.className = 'kw-toast';
    el.setAttribute('role', 'status');
    el.textContent = message;
    doc.body.append(el);
    setTimeout(() => el.remove(), 4000);
}

function button(doc: Document, className: string, label: string, attr?: string): HTMLButtonElement {
    const b = doc.createElement('button');
    b.type = 'button';
    b.className = className;
    b.textContent = label;
    if (attr) b.setAttribute(attr, '');
    return b;
}

function buildDock(doc: Document, countLabel: string) {
    const dock = doc.createElement('div');
    dock.className = 'kw-dock kw-noprint';
    dock.setAttribute('role', 'region');
    dock.setAttribute('aria-label', t('Reviewer tools', 'Prüfwerkzeuge'));

    const pen = doc.createElement('button');
    pen.type = 'button';
    pen.className = 'kw-pen';
    pen.setAttribute('aria-pressed', 'false');
    const nib = doc.createElementNS(NS, 'svg');
    nib.setAttribute('class', 'kw-pen__nib');
    nib.setAttribute('viewBox', '0 0 24 24');
    nib.setAttribute('fill', 'none');
    nib.setAttribute('stroke', 'currentColor');
    nib.setAttribute('stroke-width', '1.75');
    nib.setAttribute('stroke-linecap', 'round');
    nib.setAttribute('stroke-linejoin', 'round');
    nib.setAttribute('aria-hidden', 'true');
    for (const d of [
        'm9 11-6 6v3h9l3-3',
        'm22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4',
    ]) {
        const path = doc.createElementNS(NS, 'path');
        path.setAttribute('d', d);
        nib.append(path);
    }
    const label = doc.createElement('span');
    if (isGerman()) {
        label.textContent = 'Markieren';
    } else {
        const long = doc.createElement('span');
        long.className = 'kw-pen__label-long';
        long.textContent = 'er';
        label.append('Highlight', long);
    }
    pen.append(nib, label);

    const notesButton = doc.createElement('button');
    notesButton.type = 'button';
    notesButton.setAttribute('data-notes', '');
    notesButton.setAttribute('aria-haspopup', 'dialog');
    const count = doc.createElement('span');
    count.className = 'kw-pen__count';
    count.setAttribute('data-count-marks', '');
    count.textContent = countLabel;
    notesButton.append(`${t('Notes', 'Notizen')} `, count);

    const cv = doc.createElement('a');
    cv.href = '/cv/#downloads';
    const arrow = doc.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↓';
    cv.append(`${t('CV', 'Lebenslauf')} `, arrow);

    dock.append(pen, notesButton, cv);
    return { dock, pen, notesButton, count };
}

function buildNotes(doc: Document) {
    const scrim = doc.createElement('div');
    scrim.className = 'kw-scrim';
    const notes = doc.createElement('aside');
    notes.className = 'kw-notes kw-noprint';
    notes.setAttribute('role', 'dialog');
    notes.setAttribute('aria-modal', 'true');
    notes.setAttribute('aria-labelledby', 'kw-notes-h');

    const head = doc.createElement('div');
    head.className = 'kw-notes__head';
    const intro = doc.createElement('div');
    intro.className = 'kw-stack';
    intro.style.setProperty('--space', 'var(--kw-s2)');
    const eyebrow = doc.createElement('p');
    eyebrow.className = 'kw-eyebrow';
    eyebrow.textContent = t('Reviewer notes', 'Notizen');
    const h2 = doc.createElement('h2');
    h2.id = 'kw-notes-h';
    h2.textContent = t('What you marked', 'Ihre Markierungen');
    const small = doc.createElement('p');
    small.className = 'kw-small';
    small.textContent = t(
        'Saved in this browser only. Nothing is sent until you choose to.',
        'Nur in diesem Browser gespeichert. Es wird nichts gesendet, bis Sie es auslösen.',
    );
    intro.append(eyebrow, h2, small);
    const close = button(doc, 'kw-btn kw-btn--ghost kw-btn--icon', '', 'data-close-notes');
    const icon = doc.createElementNS(NS, 'svg');
    icon.setAttribute('class', 'kw-icon');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('fill', 'none');
    icon.setAttribute('stroke', 'currentColor');
    icon.setAttribute('stroke-width', '1.75');
    icon.setAttribute('stroke-linecap', 'round');
    icon.setAttribute('aria-hidden', 'true');
    const x = doc.createElementNS(NS, 'path');
    x.setAttribute('d', 'M6 6l12 12M18 6 6 18');
    icon.append(x);
    const closeLabel = doc.createElement('span');
    closeLabel.className = 'kw-sr';
    closeLabel.textContent = t('Close notes', 'Notizen schließen');
    close.append(icon, closeLabel);
    head.append(intro, close);

    const body = doc.createElement('div');
    body.className = 'kw-notes__body';
    body.setAttribute('data-notes-body', '');

    const foot = doc.createElement('div');
    foot.className = 'kw-notes__foot';
    const email = button(
        doc,
        'kw-btn kw-btn--primary',
        t('Email my notes to Youssef', 'Notizen per E-Mail an Youssef senden'),
        'data-email-notes',
    );
    const cluster = doc.createElement('div');
    cluster.className = 'kw-cluster';
    cluster.append(
        button(
            doc,
            'kw-btn kw-btn--secondary kw-btn--sm',
            t('Copy my notes', 'Notizen kopieren'),
            'data-copy-notes',
        ),
        button(
            doc,
            'kw-btn kw-btn--ghost kw-btn--sm',
            t('Clear all marks', 'Alle Markierungen löschen'),
            'data-clear-notes',
        ),
    );
    foot.append(email, cluster);

    notes.append(head, body, foot);
    return { scrim, notes, body };
}

/** Wrap the text nodes a range covers, one `.kw-mark--reader` span per node. */
function wrapRange(doc: Document, range: Range, id: string): number {
    const root = elementOf(range.commonAncestorContainer);
    if (!root) return 0;
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) =>
            range.intersectsNode(n) && n.textContent?.trim() && isMarkable(n)
                ? NodeFilter.FILTER_ACCEPT
                : NodeFilter.FILTER_REJECT,
    });
    const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    let wrapped = 0;
    for (const n of nodes) {
        const start = n === range.startContainer ? range.startOffset : 0;
        const end = n === range.endContainer ? range.endOffset : (n.textContent ?? '').length;
        if (end <= start) continue;
        let target = n;
        if (start > 0) target = target.splitText(start);
        if (end - start < (target.textContent ?? '').length) target.splitText(end - start);
        const span = doc.createElement('span');
        span.className = 'kw-mark kw-mark--reader';
        span.dataset.markId = id;
        span.title = t(
            'Your mark. Click it in highlighter mode to remove it.',
            'Ihre Markierung. Im Markiermodus anklicken, um sie zu entfernen.',
        );
        target.replaceWith(span);
        span.append(target);
        wrapped++;
    }
    return wrapped;
}

function unwrap(doc: Document, id: string): void {
    doc.querySelectorAll(`[data-mark-id="${CSS.escape(id)}"]`).forEach((span) => {
        const parent = span.parentNode;
        span.replaceWith(...span.childNodes);
        parent?.normalize();
    });
}

/** The reviewer dock: a highlighter, saved notes, and a CV link. Marks live under yok-marks. */
export function initReviewer(doc: Document, opts: { email: string }): void {
    const html = doc.documentElement;
    const main = doc.querySelector('main');
    const page = normalizePage(location.pathname);
    const pageName = doc.title.split(/\s[—–|·]\s/)[0] || page;

    const { dock, pen, notesButton, count } = buildDock(doc, String(readMarks().length));
    const { scrim, notes, body } = buildNotes(doc);
    doc.body.append(dock, scrim, notes);

    const renderNotes = () => {
        const list = readMarks();
        body.replaceChildren();
        if (!list.length) {
            const empty = doc.createElement('div');
            empty.className = 'kw-empty';
            const strong = doc.createElement('strong');
            strong.textContent = t('No marks yet', 'Noch keine Markierungen');
            const hint = doc.createElement('span');
            hint.textContent = t(
                'Turn on the highlighter, then select any phrase that matters to you. Your marks collect here across every page.',
                'Schalten Sie den Markiermodus ein und wählen Sie eine wichtige Passage aus. Ihre Markierungen sammeln sich hier, seitenübergreifend.',
            );
            empty.append(strong, hint);
            body.append(empty);
            return;
        }
        const groups = new Map<string, { page: string; items: Mark[] }>();
        for (const m of list) {
            const key = m.pageName || m.page;
            const group = groups.get(key) ?? { page: m.page, items: [] };
            group.items.push(m);
            groups.set(key, group);
        }
        for (const [name, group] of groups) {
            const section = doc.createElement('section');
            section.className = 'kw-stack';
            section.style.setProperty('--space', 'var(--kw-s2)');
            const h3 = doc.createElement('h3');
            const link = doc.createElement('a');
            link.href = group.page === '/' ? '/' : `${normalizePage(group.page)}/`;
            link.textContent = name;
            h3.append(link);
            const ul = doc.createElement('ul');
            for (const m of group.items) {
                const li = doc.createElement('li');
                const quote = doc.createElement('span');
                quote.textContent = `“${m.text}”`;
                const remove = button(
                    doc,
                    'kw-btn kw-btn--ghost kw-btn--sm',
                    t('Remove', 'Entfernen'),
                );
                remove.dataset.remove = m.id;
                const hidden = doc.createElement('span');
                hidden.className = 'kw-sr';
                hidden.textContent = t(' this mark', ' diese Markierung');
                remove.append(hidden);
                li.append(quote, remove);
                ul.append(li);
            }
            section.append(h3, ul);
            body.append(section);
        }
    };
    const save = (list: Mark[]) => {
        writeMarks(list);
        count.textContent = String(list.length);
        renderNotes();
    };

    const restore = () => {
        if (!main) return;
        for (const m of readMarks().filter((x) => normalizePage(x.page) === page)) {
            // Match against all markable text at once, so a mark may cross line breaks and inline elements.
            const nodes: Text[] = [];
            const walker = doc.createTreeWalker(main, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) {
                const n = walker.currentNode as Text;
                if (isMarkable(n)) nodes.push(n);
            }
            const found = findNormalizedRange(
                nodes.map((n) => n.data),
                m.text,
            );
            if (!found) continue;
            const range = doc.createRange();
            range.setStart(nodes[found.startChunk], found.startOffset);
            range.setEnd(nodes[found.endChunk], found.endOffset);
            wrapRange(doc, range, m.id);
        }
    };

    const setReviewing = (on: boolean) => {
        pen.setAttribute('aria-pressed', String(on));
        html.toggleAttribute('data-reviewing', on);
        if (on && !wasCoached()) {
            const coach = doc.createElement('div');
            coach.className = 'kw-coach';
            coach.setAttribute('role', 'status');
            coach.textContent = t(
                'Select any text to mark it. Click a mark to remove it.',
                'Text auswählen, um ihn zu markieren. Eine Markierung anklicken, um sie zu entfernen.',
            );
            doc.body.append(coach);
            setTimeout(() => coach.remove(), 4200);
            setCoached();
        }
    };

    const captureSelection = () => {
        if (!main || !html.hasAttribute('data-reviewing')) return;
        const sel = getSelection();
        if (!sel || sel.isCollapsed || !sel.rangeCount) return;
        const range = sel.getRangeAt(0);
        // range.toString() keeps the DOM text; sel.toString() would return CSS-transformed (for example uppercase) text.
        const text = range.toString().replace(/\s+/g, ' ').trim();
        const ends = [range.startContainer, range.endContainer].map(elementOf);
        const focused = doc.activeElement;
        const inEditable =
            ends.some((el) => !el || !!el.closest(EDITABLE)) || !!focused?.closest(FIELD);
        if (!shouldCaptureSelection(text, inEditable)) return;
        if (!main.contains(range.commonAncestorContainer)) return;
        if (ends.some((el) => el && isLivewireOwned(el))) return;
        const id = `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
        const wrapped = wrapRange(doc, range, id);
        sel.removeAllRanges();
        if (wrapped === 0) return;
        save([...readMarks(), { id, page, pageName, text, at: new Date().toISOString() }]);
        toast(doc, t('Marked. It’s in your notes.', 'Markiert. Es steht in Ihren Notizen.'));
    };

    pen.addEventListener('click', () => setReviewing(pen.getAttribute('aria-pressed') !== 'true'));
    main?.addEventListener('mouseup', () => setTimeout(captureSelection, 0));
    // Only when Shift itself is released, so typing two characters after a selection is not a mark.
    main?.addEventListener('keyup', (event) => {
        if (event.key === 'Shift') captureSelection();
    });
    let selectionTimer: ReturnType<typeof setTimeout> | undefined;
    doc.addEventListener('selectionchange', () => {
        if (!html.hasAttribute('data-reviewing') || !matchMedia('(pointer: coarse)').matches)
            return;
        clearTimeout(selectionTimer);
        selectionTimer = setTimeout(captureSelection, 700);
    });
    main?.addEventListener('click', (event) => {
        const mark = (event.target as Element | null)?.closest<HTMLElement>('.kw-mark--reader');
        if (!mark || !html.hasAttribute('data-reviewing')) return;
        event.preventDefault();
        const id = mark.dataset.markId ?? '';
        unwrap(doc, id);
        save(readMarks().filter((x) => x.id !== id));
    });

    let returnFocus: HTMLElement | null = null;
    const openNotes = () => {
        returnFocus = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
        renderNotes();
        notes.setAttribute('data-open', '');
        scrim.setAttribute('data-open', '');
        notes.querySelector<HTMLElement>('[data-close-notes]')?.focus();
    };
    const closeNotes = () => {
        notes.removeAttribute('data-open');
        scrim.removeAttribute('data-open');
        returnFocus?.focus();
    };
    notesButton.addEventListener('click', openNotes);
    scrim.addEventListener('click', closeNotes);
    // On the document, not the panel: removing a note re-renders the list, and focus may have
    // fallen to <body> before it is moved back, so Escape and the Tab trap must still work.
    doc.addEventListener('keydown', (event) => {
        if (!notes.hasAttribute('data-open')) return;
        if (event.key === 'Escape') {
            closeNotes();
            return;
        }
        if (event.key !== 'Tab') return;
        const focusable = [...notes.querySelectorAll<HTMLElement>('button, a[href]')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && doc.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && doc.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });
    notes.addEventListener('click', (event) => {
        const target = event.target as Element;
        if (target.closest('[data-close-notes]')) closeNotes();
        const remove = target.closest<HTMLElement>('[data-remove]');
        if (remove) {
            const id = remove.dataset.remove ?? '';
            const index = [...notes.querySelectorAll('[data-remove]')].indexOf(remove);
            unwrap(doc, id);
            save(readMarks().filter((x) => x.id !== id));
            // The list was rebuilt, so put focus on the next Remove button, or the close button
            // once the list is empty.
            const left = [...notes.querySelectorAll<HTMLElement>('[data-remove]')];
            (
                left[Math.min(index, left.length - 1)] ??
                notes.querySelector<HTMLElement>('[data-close-notes]')
            )?.focus();
        }
        if (target.closest('[data-copy-notes]')) {
            const done = () => toast(doc, t('Copied your notes', 'Notizen kopiert'));
            const copied = navigator.clipboard?.writeText(notesToText(readMarks()));
            if (copied) void copied.catch(() => undefined).finally(done);
            else done();
        }
        if (target.closest('[data-clear-notes]') && readMarks().length) {
            readMarks().forEach((m) => unwrap(doc, m.id));
            save([]);
            toast(doc, t('Cleared all marks', 'Alle Markierungen gelöscht'));
        }
        if (target.closest('[data-email-notes]')) {
            const subject = encodeURIComponent('Notes on your portfolio');
            const text = encodeURIComponent(notesToText(readMarks()));
            location.href = `mailto:${opts.email}?subject=${subject}&body=${text}`;
        }
    });

    restore();
}
