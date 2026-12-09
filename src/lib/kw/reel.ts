import navigation from '../../data/navigation.json';

/**
 * Where a path sits in the run of five destinations (Work, Proof, Approach, Toolbox, CV), and the
 * destination that follows it. The title card and the closing card of every inner page read this;
 * resources/views/components/kw/next.blade.php works the same out for the Laravel pages.
 */
export type Reel = {
    label: string;
    no: string;
    next: { label: string; href: string; line: string; no: string };
};

const pad = (n: number) => String(n).padStart(2, '0');

export function reelOf(pathname: string): Reel | undefined {
    const first = pathname.split('/').filter(Boolean)[0] ?? '';
    const key = (navigation.sections as Record<string, string>)[first];
    const index = navigation.primary.findIndex((item) => item.key === key);
    if (index < 0) return undefined;
    const nextIndex = (index + 1) % navigation.primary.length;
    const { label, href, line } = navigation.primary[nextIndex];
    return {
        label: navigation.primary[index].label,
        no: pad(index + 1),
        next: { label, href, line, no: pad(nextIndex + 1) },
    };
}
