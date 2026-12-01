import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

// The Vault shows a kit as "Tested" only when this file names a behaviour spec for it.
const evidence = JSON.parse(readFileSync('src/data/vault-evidence.json', 'utf8'));
const kits = readdirSync('src/content/vault', { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

test('every kit marked as tested names a spec that drives it in both engines', () => {
    assert.ok(Object.keys(evidence).length > 0);
    for (const [kit, spec] of Object.entries(evidence)) {
        assert.ok(kits.includes(kit), kit + ' is not a Vault kit');
        assert.match(spec, /^tests\/workbench\/[\w-]+\.spec\.mjs$/, kit);
        assert.ok(existsSync(spec), spec + ' does not exist');
        const source = readFileSync(spec, 'utf8');
        assert.ok(source.includes("'" + kit + "'") || source.includes('"' + kit + '"'), spec + ' never opens ' + kit);
        for (const engine of ['alpine', 'react'])
            assert.ok(source.includes("'" + engine + "'") || source.includes('"' + engine + '"'), spec + ' skips ' + engine);
    }
});

test('the Livewire source pages cite a verifier that mounts every kit and runs in CI', () => {
    const verifier = readFileSync('tests/workbench/verify-livewire.php', 'utf8');
    assert.match(verifier, /glob\(\$base\.'\/\*\/kit\.json'\)/);
    assert.match(readFileSync('.github/workflows/checks.yml', 'utf8'), /php tests\/workbench\/verify-livewire\.php/);
});
