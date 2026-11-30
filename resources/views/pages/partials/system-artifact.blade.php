<figure class="ha-artifact ha-artifact-{{ strtolower($code) }}" data-specimen="{{ $code }}">
    <div class="ha-exhibit" aria-hidden="true">
        @switch($code)
            @case('SYS-03')
                <div class="ha-instrument" dir="ltr">
                    <i class="ha-screws"></i>
                    <div class="ha-instrument-head">
                        <b>RETENTION METER</b>
                        <span>{{ $artifact['indicator'] }}</span>
                    </div>
                    <div class="ha-lcd">
                        <div class="ha-rate">
                            <strong data-display>{{ $artifact['overview']['display'] }}</strong>
                            <span data-dial-label>Pooled retention</span>
                        </div>
                        <div class="ha-led-banks">
                            @foreach ($artifact['readings'] as $site)
                                @if ($site['denominator'] > 0)
                                    <div class="ha-bank" data-physical-part="{{ $loop->index }}">
                                        <div class="ha-led-grid">
                                            @for ($led = 0; $led < $site['denominator']; $led++)
                                                <i @class(['is-lit' => $led < $site['numerator']])></i>
                                            @endfor
                                        </div>
                                        <span>{{ $site['numerator'] }}/{{ $site['denominator'] }}</span>
                                    </div>
                                @endif
                            @endforeach
                        </div>
                    </div>
                    <div class="ha-instrument-foot"><i></i><span>PARTICIPANTS / YTD</span><em></em></div>
                </div>
                @break

            @case('SYS-02')
                <div class="ha-clock" dir="ltr">
                    <div class="ha-paper">
                        <div class="ha-paper-head"><b>LEAVE REGISTER</b><span>{{ $artifact['site'] }}</span></div>
                        <div class="ha-calendar">
                            @foreach ($artifact['readings'] as $day)
                                <div data-physical-part="{{ $loop->index }}" @class(['is-workday' => $day['hours'] > 0])>
                                    <span>{{ $day['weekday'] }}</span>
                                    <strong>{{ substr($day['label'], -2) }}</strong>
                                    <i></i>
                                    <b>{{ $day['display'] }}</b>
                                </div>
                            @endforeach
                        </div>
                        <div class="ha-paper-foot">
                            <span data-dial-label>{{ $artifact['dateLabel'] }}</span>
                            <b data-display>{{ $artifact['overview']['display'] }}</b>
                        </div>
                    </div>
                    <div class="ha-clock-base"><i></i><span>SITE CALENDAR</span></div>
                </div>
                @break

            @case('SYS-01')
                <img class="ha-device" src="{{ Vite::asset('src/assets/home/endpoint-assembly.webp') }}"
                    width="1160" height="850" alt="" loading="lazy">
                <div class="ha-telemetry">
                    <span data-dial-label>Sample endpoints</span>
                    <strong data-display>{{ $artifact['overview']['display'] }}</strong>
                </div>
                @break
        @endswitch
    </div>
    <figcaption>
        <details class="ha-readings">
            <summary><x-icon name="scan-line" :size="16" /> Inspect sample</summary>
            <div>
                <strong>{{ $artifact['title'] }}</strong>
                <ul>
                    <li data-sample-row="-1" data-name="{{ $artifact['overview']['label'] }}"
                        data-value="{{ $artifact['overview']['display'] }}" data-info="{{ $artifact['overview']['detail'] }}">
                        <span>{{ $artifact['overview']['label'] }}</span>
                        <bdi>{{ $artifact['overview']['display'] }}</bdi>
                    </li>
                    @foreach ($artifact['readings'] as $reading)
                        <li data-sample-row="{{ $loop->index }}" data-name="{{ $reading['label'] }}"
                            data-value="{{ $reading['display'] }}" data-info="{{ $reading['detail'] }}">
                            <span>{{ $reading['label'] }}</span><bdi>{{ $reading['reading'] }}</bdi>
                        </li>
                    @endforeach
                </ul>
                <output class="ha-inspection-result" aria-live="polite" hidden></output>
            </div>
        </details>
        <span class="ha-art-note">Synthetic data</span>
    </figcaption>
</figure>
