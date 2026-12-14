import {
    kpiCsvMaxBytes,
    reviewKpiCsv,
    type KpiMapping,
    type KpiReview,
} from '../../lib/tools/kpi-report';

export type KpiRequest = { input: string | File; mapping?: KpiMapping };
export type KpiResponse = { text?: string } & ({ review: KpiReview } | { error: string });

const worker = self as unknown as {
    onmessage: (event: MessageEvent<KpiRequest>) => void;
    postMessage: (response: KpiResponse) => void;
};

worker.onmessage = async ({ data: { input, mapping } }) => {
    let csv: string;
    if (typeof input === 'string') {
        csv = input;
    } else {
        if (input.size > kpiCsvMaxBytes) {
            worker.postMessage({
                error: 'Choose a CSV under 2 MiB or split it into smaller reports.',
            });
            return;
        }
        try {
            csv = await input.text();
        } catch {
            worker.postMessage({
                error: 'The file could not be read. Choose it again or paste the CSV.',
            });
            return;
        }
    }
    const text = typeof input === 'string' ? undefined : csv;
    try {
        const review = reviewKpiCsv(csv, mapping);
        worker.postMessage({ text, review });
    } catch (reason) {
        worker.postMessage({
            text,
            error: reason instanceof Error ? reason.message : 'Check the CSV file and try again.',
        });
    }
};
