import { mkdir, writeFile } from 'node:fs/promises';
import { siteName } from '../src/data/brand.ts';
import { profile, selectedWork } from '../src/data/profile.ts';
import { searchScopes } from '../src/data/search-scopes.ts';
import { sandboxChallenges, sandboxTitles } from '../src/data/sandbox-directory.ts';

const output = new URL('../storage/framework/portfolio/', import.meta.url);
await mkdir(output, { recursive: true });
await writeFile(
    new URL('metadata.json', output),
    JSON.stringify({
        profile,
        selectedWork,
        siteName,
        searchScopes,
        sandboxChallenges,
        sandboxTitles,
    }),
);
