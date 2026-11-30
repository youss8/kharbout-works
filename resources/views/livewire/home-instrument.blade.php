@php($reading = $readings[$activeReading])

<figure class="ha-artifact ha-artifact-{{ strtolower($selectedSystem['code']) }}">
    <div class="ha-exhibit" aria-hidden="true" dir="ltr">
        @if ($system === 'tracking')
            <div class="ha-instrument">
                <i class="ha-screws"></i>
                <div class="ha-instrument-head"><b>RETENTION METER</b><span>Placement retention at six months</span></div>
                <div class="ha-lcd">
                    <div class="ha-rate">
                        <strong data-display>{{ $reading['value'] }}</strong>
                        <span>{{ $activeReading === 'pooled' ? $selectedSystem['meter'] : $reading['label'] }}</span>
                    </div>
                    <div class="ha-led-banks">
                        @foreach ($readings as $id => $site)
                            @if (isset($site['rows']['Participants']))
                                <div class="ha-bank" @if ($activeReading === $id) data-highlight @elseif ($activeReading !== 'pooled') data-muted @endif>
                                    <div class="ha-led-grid">
                                        @for ($index = 0; $index < (int) $site['rows']['Participants']; $index++)
                                            <i @class(['is-lit' => $index < (int) $site['rows']['Retained']])></i>
                                        @endfor
                                    </div>
                                    <span>{{ $site['rows']['Retained'] }}/{{ $site['rows']['Participants'] }}</span>
                                </div>
                            @endif
                        @endforeach
                    </div>
                </div>
                <div class="ha-instrument-foot"><i></i><span>PARTICIPANTS / YTD</span><em></em></div>
            </div>
        @elseif ($system === 'hr')
            <div class="ha-clock">
                <div class="ha-paper">
                    <div class="ha-paper-head"><b>LEAVE REGISTER</b><span>Site calendar</span></div>
                    <div class="ha-calendar">
                        @foreach ($readings['full']['days'] as $date => $day)
                            <div @class(['is-workday' => $day['value'] !== '0h']) @if ($activeReading === $date) data-highlight @elseif ($activeReading !== 'full') data-muted @endif>
                                <span>{{ gmdate('D', strtotime($date.'T00:00:00Z')) }}</span>
                                <strong>{{ substr($date, -2) }}</strong><i></i><b>{{ $day['value'] }}</b>
                            </div>
                        @endforeach
                    </div>
                    <div class="ha-paper-foot"><span>{{ $reading['label'] }}</span><b data-display>{{ $reading['value'] }}</b></div>
                </div>
                <div class="ha-clock-base"><i></i><span>SITE CALENDAR</span></div>
            </div>
        @else
            <div class="ha-device tall-device"></div>
            <div class="ha-telemetry">
                <span>{{ $activeReading === 'all' ? $selectedSystem['meter'] : $reading['label'] }}</span>
                <strong data-display>{{ $reading['value'] }}</strong>
            </div>
        @endif
    </div>
    <figcaption>
        <details class="ha-readings" wire:ignore.self>
            <summary>Inspect sample</summary>
            <div>
                <strong>{{ $selectedSystem['meter'] }}</strong>
                <ul>
                    @foreach ($readings as $id => $option)
                        <li wire:key="home-reading-{{ $system }}-{{ $id }}">
                            <button type="button" wire:click="selectReading('{{ $id }}')" aria-pressed="{{ $activeReading === $id ? 'true' : 'false' }}">
                                <span>{{ $system === 'hr' && $id !== 'full' ? $id : $option['label'] }}</span>
                                <bdi>{{ $option['value'] }}</bdi>
                            </button>
                        </li>
                    @endforeach
                </ul>
                <output class="ha-inspection-result" aria-live="polite">{{ $reading['label'] }} · {{ $reading['value'] }} · {{ $reading['detail'] }}</output>
            </div>
        </details>
        <span class="ha-art-note">Synthetic data</span>
    </figcaption>
</figure>
