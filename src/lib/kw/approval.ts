import { isLivewireOwned } from './motion';

/**
 * The hero approval card (`[data-approval]`) replays a real leave request: submitted, reviewed,
 * raced by two approvers and approved, then it starts over. The server renders the finished
 * sequence, so the card reads the same without scripts, and reduced motion keeps it there.
 */

type Frame = {
    /** Index of the current .kw-track step; earlier steps are done and later ones upcoming. */
    step: number;
    pill: ['wait' | 'pass', string];
    line: [time: string, text: string, result: string, tone: 'ok' | 'no'];
};

const FRAMES: readonly Frame[] = [
    {
        step: 0,
        pill: ['wait', 'Submitted'],
        line: ['09:14:02', 'POST /leave-requests', '201 Created', 'ok'],
    },
    {
        step: 1,
        pill: ['wait', 'Manager review'],
        line: ['09:14:31', 'Quote locked · 24 h from balance', 'held', 'ok'],
    },
    {
        step: 2,
        pill: ['wait', 'HR review'],
        line: ['09:15:08', 'Reviewer A approves', '200 OK', 'ok'],
    },
    {
        step: 2,
        pill: ['wait', 'HR review'],
        line: ['09:15:08', 'Reviewer B approves', '409 Conflict', 'no'],
    },
    {
        step: 3,
        pill: ['pass', 'Approved'],
        line: ['09:15:09', '1 approval · 1 audit event', 'saved', 'ok'],
    },
];

/** The log shows the latest four events, like the server-rendered card. */
const LOG_ROWS = 4;
const STEP_MS = 1500;
const HOLD_MS = 4200;

export function initApproval(doc: Document): void {
    const card = doc.querySelector<HTMLElement>('[data-approval]');
    // Livewire would morph the card back; the Laravel home renders it inside wire:ignore.
    if (!card || isLivewireOwned(card)) return;
    const steps = [...card.querySelectorAll<HTMLElement>('.kw-track li')];
    const pill = card.querySelector<HTMLElement>('[data-approval-pill]');
    const log = card.querySelector<HTMLElement>('.kw-log');
    if (!pill || !log || !steps.length) return;

    const show = ({ step, pill: [tone, label], line: [time, text, result, outcome] }: Frame) => {
        steps.forEach((li, n) => {
            li.dataset.state = n < step ? 'done' : n === step ? 'current' : 'next';
        });
        pill.classList.remove('kw-pill--wait', 'kw-pill--pass');
        pill.classList.add(`kw-pill--${tone}`);
        pill.textContent = label;

        const row = doc.createElement('li');
        const when = doc.createElement('time');
        when.textContent = time;
        const what = doc.createElement('span');
        what.textContent = text;
        const status = doc.createElement('span');
        status.className = outcome;
        status.textContent = result;
        row.append(when, what, status);
        log.append(row);
        while (log.children.length > LOG_ROWS) log.firstElementChild?.remove();
    };

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        FRAMES.forEach(show);
        return;
    }

    let next = 0;
    const tick = () => {
        if (!card.isConnected) return;
        if (next === 0) log.replaceChildren();
        show(FRAMES[next]);
        next = (next + 1) % FRAMES.length;
        setTimeout(tick, next === 0 ? HOLD_MS : STEP_MS);
    };
    tick();
}
