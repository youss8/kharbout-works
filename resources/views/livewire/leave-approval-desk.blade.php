<div class="hr-desk" x-data>
    <div class="hr-heading">
        <div class="hr-choices" role="group" aria-label="Leave desk role">
            @foreach ($roles as $choice)
                <button type="button" aria-pressed="{{ $role === $choice ? 'true' : 'false' }}"
                    wire:click="pickRole(@js($choice))">{{ $choice }}</button>
            @endforeach
        </div>
        <button type="button" wire:click="resetDemo">Reset Demo State</button>
    </div>
    <p class="hr-context">{{ $site['name'] }} · Simulation date <time datetime="{{ $today }}"><bdi>{{ $today }}</bdi></time></p>
    <dl class="hr-metrics">
        @foreach ($summary as $label => $value)
            <div><dt>{{ $label }}</dt><dd><bdi>{{ $value }}</bdi></dd></div>
        @endforeach
    </dl>

    <div class="hr-columns">
        <section class="hr-panel">
            <h4>Leave balances</h4>
            <p class="hr-context">{{ $employee['name'] }}</p>
            @foreach ($state['balances'] as $balance)
                <div class="hr-balance" aria-label="{{ $balance['type'] }} balance" wire:key="leave-balance-{{ $balance['type'] }}">
                    <h5>{{ $balance['type'] }}</h5>
                    <dl class="hr-hours">
                        <div><dt>Deserved</dt><dd><bdi>{{ $balance['deservedHours'] }}h</bdi></dd></div>
                        <div><dt>Used</dt><dd><bdi>{{ $balance['usedHours'] }}h</bdi></dd></div>
                        <div><dt>Pending</dt><dd><bdi>{{ $balance['pendingHours'] }}h</bdi></dd></div>
                        <div><dt>Remaining</dt><dd><bdi>{{ \App\Domain\LeaveDesk::remaining($balance) }}h</bdi></dd></div>
                    </dl>
                    @if ($balance['overtimeCreditHours'])
                        <span class="status-badge surface" data-tone="ok">
                            <span aria-hidden="true">＋</span><span><bdi>{{ $balance['overtimeCreditHours'] }}h</bdi> overtime credit</span>
                        </span>
                    @endif
                </div>
            @endforeach
        </section>

        @if ($role === 'Employee')
            <section class="hr-panel" wire:key="leave-composer">
                <h4>Request composer</h4>
                <form class="hr-fields" wire:submit="submitRequest">
                    <label>
                        Leave type
                        <select wire:model.change.live="type">
                            @foreach ($state['balances'] as $balance)
                                <option value="{{ $balance['type'] }}" @selected($type === $balance['type'])>{{ $balance['type'] }}</option>
                            @endforeach
                        </select>
                    </label>
                    <div class="hr-dates">
                        <label>From<input type="date" required value="{{ $from }}" wire:model.change.live="from"></label>
                        <label>Through<input type="date" required value="{{ $to }}" wire:model.change.live="to"></label>
                    </div>
                    <label>
                        Part of day
                        <select wire:model.change.live="partOfDay">
                            <option value="full" @selected($partOfDay === 'full')>Full day</option>
                            <option value="am" @selected($partOfDay === 'am')>AM</option>
                            <option value="pm" @selected($partOfDay === 'pm')>PM</option>
                        </select>
                    </label>
                    <label>
                        Stand-in colleague
                        <select wire:model="standIn">
                            <option value="">No stand-in nominated</option>
                            @foreach ($teamNames as $id => $name)
                                <option value="{{ $id }}" @selected($standIn === $id)>{{ $name }}</option>
                            @endforeach
                        </select>
                    </label>
                    @if ($formOverlaps)
                        <p>Team overlap · {{ implode(', ', $formOverlaps) }}</p>
                    @endif
                    <p class="hr-context"><strong>Day-by-day chips [spec]</strong> show the weekends and holidays omitted by the observed <code>quote.excludedDates</code> contract.</p>
                    <ul class="hr-pricing" aria-label="Day-by-day quote">
                        @foreach ($quote['days'] as $day)
                            <li wire:key="quote-{{ $day['date'] }}">
                                <time datetime="{{ $day['date'] }}"><bdi>{{ $day['date'] }}</bdi></time>
                                <span @class(['status-badge', $day['hours'] ? 'surface' : 'dashed'])>
                                    <span aria-hidden="true">{{ $day['hours'] ? '●' : '○' }}</span><span>{{ $day['label'] }}</span>
                                </span>
                                <bdi>{{ $day['holiday'] ?? $day['hours'].'h' }}</bdi>
                            </li>
                        @endforeach
                    </ul>
                    <output class="hr-total">Quoted hours · @if ($quote['hours'] === null)<bdi aria-label="not set">—</bdi>@else<bdi>{{ $quote['hours'] }}h</bdi>@endif</output>
                    @if ($problem)
                        <p>{{ $problem }}</p>
                    @endif
                    <button type="submit" @disabled($problem !== '')>Submit request</button>
                </form>
            </section>
        @endif

        <aside class="hr-panel hr-inbox" aria-label="Leave decision drawer">
            <h4>{{ match ($role) { 'Direct Manager' => 'To decide', 'Regional Personnel' => 'Personnel review', default => 'My requests' } }}</h4>
            @if ($role !== 'Employee')
                <button type="button" aria-pressed="{{ $state['history'] ? 'true' : 'false' }}"
                    wire:click="toggleHistory">Include decision history</button>
            @endif
            <div class="hr-choices">
                @foreach ($inbox as $item)
                    <button type="button" aria-pressed="{{ $state['selected'] === $item['id'] ? 'true' : 'false' }}"
                        wire:key="leave-inbox-{{ $item['id'] }}" wire:click="selectRequest(@js($item['id']))">
                        <bdi>{{ $item['id'] }}</bdi>
                    </button>
                @endforeach
            </div>
            @if (! $inbox)
                <p>The decision queue is clear.</p>
            @endif
            @if ($request)
                @php
                    [$tone, $glyph] = match ($request['status']) {
                        'pending' => ['outline', '◷'],
                        'rejected' => ['dashed', '−'],
                        default => ['surface', '✓'],
                    };
                @endphp
                <div class="hr-detail" wire:key="leave-detail-{{ $request['id'] }}">
                    <h5><bdi>{{ $request['id'] }}</bdi> · {{ $request['type'] }}</h5>
                    <span class="status-badge {{ $tone }}"><span aria-hidden="true">{{ $glyph }}</span><span>{{ $request['status'] }}</span></span>
                    <p><time datetime="{{ $request['from'] }}"><bdi>{{ $request['from'] }}</bdi></time> – <time datetime="{{ $request['to'] }}"><bdi>{{ $request['to'] }}</bdi></time></p>
                    <p><bdi>{{ $request['hours'] }}h</bdi> · {{ $request['partOfDay'] }}</p>
                    @if ($requestStandIn)
                        <p>Stand-in · {{ $requestStandIn }}</p>
                    @endif
                    @if ($requestOverlaps)
                        <p>Team overlap · {{ implode(', ', $requestOverlaps) }}</p>
                    @endif
                    @if ($actions)
                        <div class="hr-fields">
                            <label>Decision note<textarea rows="2" maxlength="500" wire:model="note"></textarea></label>
                            <fieldset class="hr-choices min-w-0 border-0 p-0" aria-label="Decision actions"
                                wire:loading.attr="disabled" wire:target="decide">
                                @if (in_array('approve', $actions, true))
                                    <button type="button" wire:click="decide('approve')">Manager approve</button>
                                    <button type="button" x-bind:disabled="!$wire.note.trim()" wire:click="decide('reject')" disabled>Reject with note</button>
                                @else
                                    <button type="button" wire:click="decide('review')">Complete Personnel review</button>
                                    <button type="button" x-bind:disabled="!$wire.note.trim()" wire:click="decide('send-back')" disabled>Personnel send-back</button>
                                @endif
                            </fieldset>
                        </div>
                    @endif
                    <h5>Decision timeline</h5>
                    <ol class="hr-timeline">
                        @foreach ($request['timeline'] as $event)
                            <li wire:key="leave-event-{{ $request['id'] }}-{{ $loop->index }}">
                                <time datetime="{{ $event['at'] }}"><bdi>{{ str_replace('T', ' ', $event['at']) }}</bdi></time>
                                <strong>{{ $event['actor'] }}</strong>
                                <span>{{ $event['event'] }}</span>
                                @if (! empty($event['note']))
                                    <span>{{ $event['note'] }}</span>
                                @endif
                            </li>
                        @endforeach
                    </ol>
                </div>
            @endif
        </aside>
    </div>

    <p class="hr-notice" role="status">{{ $state['notice'] }}</p>
    <details>
        <summary>What engineering invariant is running here?</summary>
        <p>Weekends and holidays price at zero. Approval moves the frozen quote from pending to used. Personnel send-back restores the same reservation and appends the objection. The opening snapshot lists 16 pending annual hours against a 24-hour open request. The desk reconciles that reservation to its recorded 24 hours on reset.</p>
    </details>
</div>
