import { useState, useSyncExternalStore } from 'react';
import { ArrowRight, CalendarDays, ChartNoAxesCombined } from 'lucide-react';

interface Ratio {
    value: string;
    detail: string;
}

interface LeaveQuote {
    value: string;
    days: { date: string; label: string; hours: number }[];
}

interface Props {
    tracking: {
        indicator: string;
        title: string;
        pooled: Ratio;
        average: Ratio;
        exclusions: string[];
        href: string;
    };
    hr: {
        full: LeaveQuote;
        am: LeaveQuote;
        href: string;
    };
}

const methodChoices = [
    ['pooled', 'Pooled ratio'],
    ['average', 'Site average'],
] as const;
const leaveChoices = [
    ['full', 'Full day'],
    ['am', 'Morning only'],
] as const;
const dateLabel = new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
});
// The pressed reading uses the marker tint as a soft wash, and signal shows current state.
const inputChoice =
    'min-h-11 cursor-pointer rounded-md border border-strong bg-surface px-3 text-sm font-semibold text-ink-secondary hover:border-accent hover:text-ink aria-pressed:border-accent aria-pressed:bg-accent-tint aria-pressed:text-accent';
const readingValue = 'block font-display text-4xl leading-tight font-bold text-ink';

// During server rendering and hydration the preview is readable with its controls disabled.
const subscribeToHydration = () => () => undefined;

export default function FeaturedWorkflows({ tracking, hr }: Props) {
    const ready = useSyncExternalStore(
        subscribeToHydration,
        () => true,
        () => false,
    );
    const [workflow, setWorkflow] = useState<'tracking' | 'hr'>('tracking');
    const [method, setMethod] = useState<'pooled' | 'average'>('pooled');
    const [partOfDay, setPartOfDay] = useState<'full' | 'am'>('full');

    const isTracking = workflow === 'tracking';
    const ratio = tracking[method];
    const quote = hr[partOfDay];

    return (
        <section
            id="featured-workflows"
            aria-labelledby="featured-workflow-title"
            className="kw-pane"
        >
            <div className="kw-pane__head" data-workflow-controls>
                <div role="group" aria-label="Choose a workflow" className="kw-seg flex-wrap">
                    <button
                        type="button"
                        disabled={!ready}
                        aria-pressed={isTracking}
                        onClick={() => setWorkflow('tracking')}
                        className="inline-flex items-center gap-2"
                    >
                        <ChartNoAxesCombined size={16} aria-hidden="true" /> Portfolio tracking
                    </button>
                    <button
                        type="button"
                        disabled={!ready}
                        aria-pressed={!isTracking}
                        onClick={() => setWorkflow('hr')}
                        className="inline-flex items-center gap-2"
                    >
                        <CalendarDays size={16} aria-hidden="true" /> Staff workflows
                    </button>
                </div>
            </div>
            <div className="kw-pane__body">
                <div>
                    <p className="kw-eyebrow">
                        {isTracking ? (
                            <>
                                <bdi>{tracking.indicator}</bdi> · Sample KPI
                            </>
                        ) : (
                            'Sample leave request · Before approval'
                        )}
                    </p>
                    <h3 id="featured-workflow-title" className="kw-title-xl mt-2">
                        {isTracking ? tracking.title : 'How much leave will be charged?'}
                    </h3>
                </div>
                {isTracking ? (
                    <>
                        <div
                            role="group"
                            aria-label="Rollup method"
                            data-workflow-controls
                            className="flex flex-wrap gap-1.5"
                        >
                            {methodChoices.map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    className={inputChoice}
                                    disabled={!ready}
                                    aria-pressed={method === key}
                                    onClick={() => setMethod(key)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <div
                            className="rounded-md bg-subtle p-4"
                            role="status"
                            aria-live="polite"
                            aria-atomic="true"
                        >
                            <bdi className={readingValue}>{ratio.value}</bdi>
                            <p className="mt-1 text-sm text-ink-secondary">{ratio.detail}</p>
                        </div>
                        {tracking.exclusions.map((note) => (
                            <p key={note} className="text-xs text-ink-secondary">
                                {note}
                            </p>
                        ))}
                    </>
                ) : (
                    <>
                        <div
                            role="group"
                            aria-label="Part of day"
                            data-workflow-controls
                            className="flex flex-wrap gap-1.5"
                        >
                            {leaveChoices.map(([key, label]) => (
                                <button
                                    key={key}
                                    type="button"
                                    className={inputChoice}
                                    disabled={!ready}
                                    aria-pressed={partOfDay === key}
                                    onClick={() => setPartOfDay(key)}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                        <div
                            className="rounded-md bg-subtle p-4"
                            role="status"
                            aria-live="polite"
                            aria-atomic="true"
                        >
                            <bdi className={readingValue}>{quote.value}</bdi>
                            <p className="mt-1 text-sm text-ink-secondary">
                                Quoted leave · holidays and weekends excluded
                            </p>
                        </div>
                        <ul
                            aria-label="Day-by-day quote"
                            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
                        >
                            {quote.days.map((day) => (
                                <li
                                    key={day.date}
                                    className="min-w-0 rounded-md border border-hairline bg-surface p-2 text-sm"
                                >
                                    <time className="block text-ink-secondary" dateTime={day.date}>
                                        {dateLabel.format(new Date(day.date))}
                                    </time>
                                    <strong className="text-ink">
                                        {day.hours ? (
                                            <bdi>{day.hours}h</bdi>
                                        ) : (
                                            day.label.replace(' excluded', '')
                                        )}
                                    </strong>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
                <a
                    href={isTracking ? tracking.href : hr.href}
                    className="inline-flex min-h-11 w-fit items-center gap-1.5 font-bold"
                >
                    {isTracking ? 'Open KPI cockpit' : 'Open leave approval desk'}{' '}
                    <ArrowRight size={15} className="directional-icon" aria-hidden="true" />
                </a>
            </div>
        </section>
    );
}
