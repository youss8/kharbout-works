<?php

declare(strict_types=1);

namespace Tests\Tall;

use App\Livewire\LeaveApprovalDesk;
use Illuminate\Foundation\Testing\TestCase;
use Livewire\Features\SupportLockedProperties\CannotUpdateLockedPropertyException;
use Livewire\Livewire;

final class LeaveApprovalDeskTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config(['app.key' => 'base64:'.base64_encode(random_bytes(32))]);
    }

    public function test_approval_and_send_back_move_the_frozen_amount_and_keep_the_timeline(): void
    {
        Livewire::test(LeaveApprovalDesk::class)
            ->assertSet('state.balances.0.pendingHours', 24)
            ->assertSet('state.balances.0.usedHours', 40)
            ->assertSeeText('Quoted hours · 16h')
            ->assertSee('Holiday excluded')
            ->assertSee('Weekend excluded')
            ->set('partOfDay', 'am')
            ->set('standIn', 'E-1077')
            ->assertSeeText('Quoted hours · 8h')
            ->call('submitRequest')
            ->assertSet('state.balances.0.pendingHours', 32)
            ->assertSet('state.requests.0.hours', 8)
            ->assertSee('Stand-in · Mira Castell')
            ->set('partOfDay', 'full')
            ->call('pickRole', 'Direct Manager')
            ->call('decide', 'approve')
            ->assertSet('state.balances.0.pendingHours', 24)
            ->assertSet('state.balances.0.usedHours', 48)
            ->call('pickRole', 'Regional Personnel')
            ->call('decide', 'send-back')
            ->assertSee('Enter a decision note first.')
            ->set('note', 'Check coverage for this shift')
            ->call('decide', 'send-back')
            ->assertSet('state.balances.0.pendingHours', 32)
            ->assertSet('state.balances.0.usedHours', 40)
            ->assertSee('Check coverage for this shift')
            ->call('pickRole', 'Direct Manager')
            ->call('decide', 'approve')
            ->call('pickRole', 'Regional Personnel')
            ->call('decide', 'review')
            ->assertSee('Personnel review completed')
            ->assertSet('state.requests.0.hrReview', 'seen')
            ->call('resetDemo')
            ->assertSet('state.balances.0.pendingHours', 24)
            ->assertSet('state.balances.0.usedHours', 40)
            ->assertSeeText('Quoted hours · 16h');
    }

    public function test_invalid_requests_do_not_change_the_ledger_and_rejection_releases_the_existing_reservation(): void
    {
        Livewire::test(LeaveApprovalDesk::class)
            ->set('to', '2027-02-30')
            ->call('submitRequest')
            ->assertSee('Choose a valid date range.')
            ->set('to', '2027-09-01')
            ->call('submitRequest')
            ->assertSee('The quote exceeds the available balance.')
            ->set('to', '2026-12-26')
            ->set('standIn', 'E-0000')
            ->call('submitRequest')
            ->assertSee('Choose a stand-in colleague from this team.')
            ->set('standIn', '')
            ->set('partOfDay', 'week')
            ->call('submitRequest')
            ->assertSee('Choose a part of day.')
            ->assertSet('state.balances.0.pendingHours', 24)
            ->call('pickRole', 'Direct Manager')
            ->assertSee('Team overlap · Jordan Okafor')
            ->set('note', 'Coverage unavailable')
            ->call('decide', 'reject')
            ->assertSet('state.balances.0.pendingHours', 0)
            ->assertSet('state.balances.0.usedHours', 40)
            ->assertSee('Coverage unavailable');

        Livewire::test(LeaveApprovalDesk::class)->assertSet('state.balances.0.pendingHours', 24);
    }

    public function test_actions_require_a_permitted_role_and_request(): void
    {
        Livewire::test(LeaveApprovalDesk::class)
            ->call('decide', 'approve')
            ->assertForbidden();

        Livewire::test(LeaveApprovalDesk::class)
            ->call('selectRequest', 'LR-298')
            ->assertNotFound();

        Livewire::test(LeaveApprovalDesk::class)
            ->call('pickRole', 'Direct Manager')
            ->call('toggleHistory')
            ->call('selectRequest', 'LR-298')
            ->call('decide', 'approve')
            ->assertForbidden();
    }

    public function test_the_browser_cannot_write_the_signed_ledger(): void
    {
        $this->expectException(CannotUpdateLockedPropertyException::class);

        Livewire::test(LeaveApprovalDesk::class)->set('state.balances.0.usedHours', 0);
    }
}
