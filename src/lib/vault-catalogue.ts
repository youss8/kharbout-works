import evidence from '../data/vault-evidence.json';

type Tier = 1 | 2 | 3 | 4;
type System = 'SYS-01' | 'SYS-02' | 'SYS-03' | 'Cross-System';

export const tierLabels: Record<Tier, string> = {
    1: 'T1 Primitives',
    2: 'T2 Controls and guards',
    3: 'T3 Workflows',
    4: 'T4 Flagship engines',
};

/** The three extraction lists the kits cite (README, “Vault catalogue”). */
export const systemNames: Record<System, string> = {
    'SYS-01': 'IT Helpdesk',
    'SYS-02': 'the staff platform',
    'SYS-03': 'Project Tracking',
    'Cross-System': 'Cross-system',
};

export const kitNumber = (order: number) => 'Kit ' + String(order).padStart(2, '0');

export const kitSystems = (systems: readonly System[]) =>
    systems.includes('Cross-System')
        ? systemNames['Cross-System']
        : systems.map((system) => systemNames[system]).join(', ');

export const provenanceLabel = (provenance: 'observed' | 'observed-plus-spec') =>
    provenance === 'observed' ? 'Observed in codebase' : 'Observed with clean-room addition [spec]';

/**
 * The spec that drives a kit's Alpine and React builds, or undefined.
 * Only a kit with a spec is labelled Tested (tests/vault-evidence.test.mjs checks the mapping).
 */
export const kitTests = (id: string): string | undefined =>
    (evidence as Record<string, string>)[id];

/** A build without a test still runs on fictional data, so it is Synthetic rather than Tested. */
export const evidenceFor = (test: string | undefined) =>
    test
        ? ({ modifier: 'tested', label: 'Tested' } as const)
        : ({ modifier: 'synthetic', label: 'Synthetic' } as const);

export const kitEvidence = (id: string) => evidenceFor(kitTests(id));

/** The three Vault kits the approval workflow recipe joins, in the order its desk uses them. */
export const approvalRecipeKits = [
    'status-gate-lifecycle',
    'fail-closed-role-drawer',
    'needs-action-inbox',
] as const;

/** Extra search words for a kit: the recipes it belongs to, so “approval” finds the approval kits. */
export const recipeKeywords = (id: string): string =>
    (approvalRecipeKits as readonly string[]).includes(id) ? 'approval workflow recipe' : '';
