<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Livewire\StatusGateLifecycle;
use Livewire\Livewire;
use Tests\TestCase;

final class StatusGatePreviewTest extends TestCase
{
    public function test_the_vault_route_mounts_the_published_livewire_example(): void
    {
        $this->withoutVite();

        $this->get('/vault/livewire/status-gate-lifecycle/')
            ->assertOk()
            ->assertSee('Proposal lifecycle')
            ->assertSee('Change status')
            ->assertSee('wire:snapshot=', false)
            ->assertSee('kw-pagehead kw-pagehead--compact', false)
            ->assertSee('kw-kit-stage', false)
            ->assertDontSee('[&_', false)
            ->assertDontSee('bg-black/50', false);
    }

    public function test_the_lifecycle_example_enforces_approval_requirements_and_version_checks(): void
    {
        Livewire::test(StatusGateLifecycle::class)
            ->call('begin')
            ->assertSee('Attach a signed funding agreement.')
            ->call('changeStatus')
            ->assertSet('current', 'Review')
            ->set('signed', true)
            ->set('budget', true)
            ->set('reason', 'Confirmed funding and dates')
            ->call('concurrentEdit')
            ->call('changeStatus')
            ->assertSet('current', 'Review')
            ->assertSee('Record changed. Reload the latest version.')
            ->call('reloadVersion')
            ->call('changeStatus')
            ->assertSet('current', 'Approved')
            ->assertSee('Moved to Approved');
    }
}
