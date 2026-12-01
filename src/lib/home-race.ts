import type Alpine from 'alpinejs';

/**
 * The approval race on the static home page. The Laravel home answers it with
 * App\Livewire\Home::approve() and resetRace(); Vercel serves the static build, which has no
 * Livewire, so this Alpine component gives the same answers with the same strings in the browser.
 */

export type Lane = 'a' | 'b';
export type RaceResult = { status: 200 | 409; text: string };
export type RaceState = { version: number; results: Partial<Record<Lane, RaceResult>> };

const LANES: readonly Lane[] = ['a', 'b'];
const WIN = '200 OK · approved, version 2 · 1 audit event';
const CONFLICT = '409 Conflict · stale_version · state approved';

const isLane = (lane: string): lane is Lane => (LANES as readonly string[]).includes(lane);

/** Both reviewers loaded version 1 and nobody has approved yet. */
export function initialRace(): RaceState {
    return { version: 1, results: {} };
}

/** Reviewer `lane` approves version 1, as ApproveRequest::run() would answer it. */
export function approveLane(state: RaceState, lane: string): RaceState {
    // Home::approve() refuses other lanes with a 422; here there is nothing to refuse them to.
    if (!isLane(lane)) return state;
    // A lane that already has an answer gets it again, like an idempotent retry.
    if (state.results[lane]) return state;
    if (state.version === 1) {
        return { version: 2, results: { ...state.results, [lane]: { status: 200, text: WIN } } };
    }
    return { ...state, results: { ...state.results, [lane]: { status: 409, text: CONFLICT } } };
}

/**
 * x-data="homeRace". Each output keeps the text it was rendered with (Waiting, or Wartet once
 * src/lib/kw/i18n.ts has applied the German data-de copy) for as long as its lane has no answer.
 */
function homeRace() {
    return {
        race: initialRace(),
        waiting: {} as Partial<Record<Lane, string>>,
        init(this: { $el: HTMLElement; waiting: Partial<Record<Lane, string>> }) {
            for (const lane of LANES) {
                const out = this.$el.querySelector(`[data-out="${lane}"]`);
                this.waiting[lane] = out?.textContent?.trim() || 'Waiting';
            }
        },
        approve(lane: Lane) {
            this.race = approveLane(this.race, lane);
        },
        reset() {
            this.race = initialRace();
        },
        answered(lane: Lane): boolean {
            return this.race.results[lane] !== undefined;
        },
        text(lane: Lane): string {
            return this.race.results[lane]?.text ?? this.waiting[lane] ?? 'Waiting';
        },
        /** The data-status attribute: absent while the lane waits, as in the Blade view. */
        status(lane: Lane): number | undefined {
            return this.race.results[lane]?.status;
        },
    };
}

export default function registerHomeRace(alpine: typeof Alpine) {
    alpine.data('homeRace', homeRace);
}
