<div
    class="no-print"
    x-data="commandPalette"
    x-on:yok-open-ask.window="open()"
    x-on:yok-theme-change.window="syncTheme()"
    x-on:keydown.window="shortcut($event)"
>
    <dialog
        id="ask-workbench"
        class="ask-dialog"
        aria-labelledby="ask-title"
        x-on:cancel.prevent="close()"
        x-on:click.self="close()"
    >
        <div class="ask-shell">
            <header class="ask-header">
                <h2 id="ask-title">Search Kharbout Works</h2>
                <button
                    class="ask-close"
                    type="button"
                    aria-label="Close command search"
                    x-on:click="close()"
                >
                    <span aria-hidden="true">×</span>
                </button>
            </header>
            <div class="ask-input">
                <span aria-hidden="true">⌕</span>
                <span class="kw-clearable" data-clearable>
                    <input
                        id="ask-query"
                        type="text"
                        role="combobox"
                        aria-label="Search pages, assets and quick actions"
                        aria-describedby="ask-help"
                        aria-controls="ask-results"
                        aria-autocomplete="list"
                        x-bind:aria-expanded="opened"
                        x-bind:aria-activedescendant="activeId"
                        dir="auto"
                        placeholder="Search in English or Arabic"
                        maxlength="200"
                        autocomplete="off"
                        spellcheck="false"
                        autofocus
                        x-bind:value="query"
                        x-on:input="filter($event.target.value)"
                        x-on:keydown="navigate($event)"
                    />
                    <x-kw.clear-button />
                </span>
            </div>
            <div class="ask-scopes" role="group" aria-label="Search within">
                <template x-for="item in scopes" x-bind:key="item.label">
                    <button
                        type="button"
                        x-bind:data-scope="item.label"
                        x-bind:aria-pressed="scope === $el.dataset.scope"
                        x-on:click="setScope($el.dataset.scope)"
                    >
                        <span x-text="item.label"></span>
                    </button>
                </template>
            </div>
            <p id="ask-help" class="ask-help">
                Search in English or Arabic <span aria-hidden="true">·</span>
                <bdi lang="ar">ابحث بالعربية أو الإنجليزية</bdi>
            </p>
            <div class="ask-scroller">
                <p class="ask-message" role="status" x-show="showLoading">
                    Loading the search index…
                </p>
                <div class="ask-message error-card" role="alert" x-show="state === 'error'">
                    <p>The search index could not be loaded.</p>
                    <button type="button" x-on:click="load()">
                        Retry search
                    </button>
                </div>
                <p class="ask-message" role="status" x-show="state === 'ready' && !choices.length">
                    No results. Try a system name, a tool or a topic like “pooled”.
                </p>
                <div
                    id="ask-results"
                    role="listbox"
                    aria-label="Search results"
                    x-bind:aria-busy="state === 'loading'"
                    x-bind:data-loading="state === 'loading' ? 'true' : null"
                >
                    <template x-for="group in groups" x-bind:key="group.title">
                        <section class="ask-group" role="group" x-bind:aria-label="group.title">
                            <div
                                class="ask-group-label"
                                aria-hidden="true"
                                x-text="group.title"
                            ></div>
                            <template x-for="option in group.items" x-bind:key="option.key">
                                <div
                                    class="ask-option"
                                    role="option"
                                    x-bind:id="'ask-option-' + option.index"
                                    x-bind:aria-selected="option.index === selected"
                                    x-on:mouseenter="selected = option.index"
                                    x-on:mousedown.prevent
                                    x-on:click="choose(option)"
                                >
                                    <div>
                                        <strong x-bind:aria-label="option.label">
                                            <template
                                                x-for="(part,i) in option.highlights"
                                                x-bind:key="i"
                                            >
                                                <span
                                                    x-bind:class="{ 'ask-match': part.matched }"
                                                    x-text="part.text"
                                                ></span>
                                            </template>
                                        </strong>
                                        <bdi
                                            lang="ar"
                                            x-show="option.matchedAlias.length"
                                            class="ask-alias"
                                        >
                                            <template
                                                x-for="(part,i) in option.matchedAlias"
                                                x-bind:key="i"
                                            >
                                                <span
                                                    x-bind:class="{ 'ask-match': part.matched }"
                                                    x-text="part.text"
                                                ></span>
                                            </template>
                                        </bdi>
                                        <p x-text="option.summary"></p>
                                    </div>
                                    <span class="ask-kind" x-text="option.kind"></span>
                                </div>
                            </template>
                        </section>
                    </template>
                </div>
            </div>
            <footer class="ask-footer">
                <span>
                    <kbd>
                        <span aria-hidden="true">↑</span>
                    </kbd>
                    <kbd>
                        <span aria-hidden="true">↓</span>
                    </kbd>
                    Move
                </span>
                <span>
                    <kbd>
                        <span aria-hidden="true">↵</span>
                    </kbd>
                    Open
                </span>
                <span>
                    <kbd>Esc</kbd> Close
                </span>
            </footer>
        </div>
    </dialog>
</div>
