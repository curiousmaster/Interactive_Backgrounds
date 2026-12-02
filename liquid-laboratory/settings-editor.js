import { get } from './environment.js';
export function mountSettingsEditor(lab) {
    const host = document.createElement('aside');
    document.body.append(host);
    const root = host.attachShadow({
        mode: 'open'
    });
    root.innerHTML = `
        <style>
            :host {
                position: fixed;
                top: 10px;
                right: 10px;
                width: min(330px,calc(100vw - 20px));
                color: #e2e8f0;
                font: 13px system-ui;
                z-index: 10;
            }
    
            * {
                box-sizing: border-box;
            }
    
            button,
            input,
            select,
            textarea {
                font: inherit;
                color: inherit;
                background: #182337;
                border: 1px solid #53627a;
                border-radius: 5px;
                padding: 6px;
            }
    
            button {
                cursor: pointer;
            }
    
            header,
            .panel {
                background: #101827e8;
                border: 1px solid #43516a;
                padding: 10px;
                border-radius: 8px;
            }
    
            header {
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
    
            .panel {
                max-height: calc(100dvh - 75px);
                overflow: auto;
            }
    
            select,
            textarea,
            input[type=text] {
                width: 100%;
            }
    
            details {
                border-bottom: 1px solid #344057;
                padding: 8px 0;
            }
    
            details details {
                margin-left: 12px;
                padding-left: 10px;
                border-left: 1px solid #53627a;
                border-bottom: 0;
            }

            .search-row {
                display: flex;
                gap: 5px;
            }

            .search-row input {
                min-width: 0;
                flex: 1;
            }

            summary {
                cursor: pointer;
                font-weight: 600;
            }
    
            label {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
                margin: 8px 0;
            }
    
            input[type=range] {
                width: 100%;
                padding: 0;
            }
    
            output {
                color: #93c5fd;
            }
    
            .actions {
                display: flex;
                flex-wrap: wrap;
                gap: 5px;
                margin: 8px 0;
            }
    
            textarea {
                min-height: 110px;
            }
    
            [hidden] {
                display: none!important;
            }
        </style>
        <header>
            <strong>Liquid Laboratory</strong>
            <button id="hide">Hide</button>
        </header>
        <div class="panel">
            <select id="env" aria-label="Environment">
            </select>
            <select id="preset" aria-label="Environment preset"></select>
            <p id="desc">
        </p>
        <div class="search-row">
            <input id="search" type="text" placeholder="Search settings" aria-label="Search settings">
            <button id="clear-search" aria-label="Clear search" title="Clear search">×</button>
        </div>
        <div class="actions">
            <button id="fold-all">Fold all</button>
            <button id="expand-all">Expand all</button>
        </div>
        <div id="sections">
        </div>
        <div class="actions">
            <button id="pause">Pause</button>
            <button id="reset">Restart</button>
            <button id="defaults">Defaults</button>
            <button id="export">Export JSON</button>
            <button id="import">Import JSON</button>
        </div>
        <textarea id="json" hidden aria-label="Settings JSON">
        </textarea>
        <div id="status" role="status">
        </div>
        </div>
    `;
    const $ = id => {
        return root.getElementById(id);
    }, panel = root.querySelector('.panel'), controls = new Map(), opened = new Set([
        "Simulation",
        "Emitter"
    ]);
    for (const e of lab.entries) {
        const o = document.createElement('option');
        o.value = e.id;
        o.textContent = e.name;
        $('env').append(o);
    }
    let searching = false;
    function build() {
        if (!searching) {
            for (const d of $('sections').querySelectorAll('details')) {
                if (d.open) {
                    opened.add(d.dataset.name);
                }
                else {
                    opened.delete(d.dataset.name);
                }
            }
        }
        searching = Boolean($('search').value);
        controls.clear();
        $('sections').replaceChildren();
        $('env').value = lab.environment.id;
        $('preset').replaceChildren(new Option('Choose environment preset', ''));
        for (const [id, preset] of Object.entries(lab.getPresets())) {
            $('preset').append(new Option(preset.name, id));
        }
        $('desc').textContent = lab.entries.find(e => {
            return e.id === lab.environment.id;
        }).description;
        const groups = new Map(), query = $('search').value.toLowerCase();
        for (const s of lab.visibleSchema()) {
            if (query && !`${s.label} ${s.section} ${s.subsection ?? ""} ${s.path}`.toLowerCase().includes(query)) {
                continue;
            }
            if (!groups.has(s.section)) {
                const d = document.createElement('details'), summary = document.createElement('summary');
                d.dataset.name = s.section;
                d.open = !!query || opened.has(s.section);
                summary.textContent = s.section;
                d.append(summary);
                $('sections').append(d);
                groups.set(s.section, d);
            }
            let parent = groups.get(s.section);
            if (s.subsection) {
                const key = `${s.section}/${s.subsection}`;
                if (!groups.has(key)) {
                    const details = document.createElement('details');
                    const summary = document.createElement('summary');
                    details.dataset.name = key;
                    details.open = !!query || opened.has(key);
                    summary.textContent = s.subsection;
                    details.append(summary);
                    parent.append(details);
                    groups.set(key, details);
                }
                parent = groups.get(key);
            }
            const d = parent, label = document.createElement('label'), name = document.createElement('span'), out = document.createElement('output');
            name.textContent = s.label;
            label.append(name);
            let input;
            if (s.type === 'select') {
                input = document.createElement('select');
                for (const v of s.options) {
                    const o = document.createElement('option');
                    o.value = v;
                    o.textContent = s.labels?.[v] ?? v;
                    input.append(o);
                }
            }
            else {
                input = document.createElement('input');
                input.type = s.type;
                if (s.type === 'range') {
                    input.min = s.min;
                    input.max = s.max;
                    input.step = s.step;
                }
            }
            input.setAttribute('aria-label', s.label);
            if (s.type === 'range') {
                label.append(out);
                d.append(label, input);
            }
            else {
                label.append(input);
                d.append(label);
            }
            const event = s.type === 'range' && s.update !== 'reset' ? 'input' : 'change';
            input.addEventListener(event, () => {
                return lab.change(s.path, s.type === 'range' ? Number(input.value) : s.type === 'checkbox' ? input.checked : input.value);
            });
            controls.set(s.path, {
                input,
                out,
                s
            });
        }
        sync();
    }
    function sync() {
        for (const [path, { input, out, s }] of controls) {
            const v = get(lab.config, path);
            if (s.type === 'checkbox') {
                input.checked = v;
            }
            else {
                input.value = v;
            }
            out.textContent = s.type === 'range' ? String(v) : '';
        }
    }
    $('hide').onclick = () => {
        panel.hidden = !panel.hidden;
        $('hide').textContent = panel.hidden ? 'Show' : 'Hide';
    };
    $('search').oninput = build;
    $('clear-search').onclick = () => {
        $('search').value = '';
        build();
        $('search').focus();
    };
    function setAllSections(expanded) {
        for (const section of $('sections').querySelectorAll('details')) {
            section.open = expanded;
            if (expanded) {
                opened.add(section.dataset.name);
            }
            else {
                opened.delete(section.dataset.name);
            }
        }
    }
    $('fold-all').onclick = () => {
        setAllSections(false);
    };
    $('expand-all').onclick = () => {
        setAllSections(true);
    };
    $('preset').onchange = () => {
        const id = $('preset').value;
        if (id) {
            lab.applyPreset(id);
            $('status').textContent = 'Preset applied.';
            $('preset').value = '';
        }
    };
    $('env').onchange = async () => {
        try {
            await lab.loadEnvironment($('env').value);
            $('status').textContent = '';
        }
        catch (e) {
            $('status').textContent = e.message;
            $('env').value = lab.environment.id;
        $('preset').replaceChildren(new Option('Choose environment preset', ''));
        for (const [id, preset] of Object.entries(lab.getPresets())) {
            $('preset').append(new Option(preset.name, id));
        }
        }
    };
    $('pause').onclick = () => {
        lab.paused = !lab.paused;
        $('pause').textContent = lab.paused ? 'Resume' : 'Pause';
    };
    $('reset').onclick = () => {
        return lab.reset();
    };
    $('defaults').onclick = () => {
        return lab.resetDefaults();
    };
    $('export').onclick = () => {
        $('json').hidden = false;
        $('json').value = JSON.stringify(lab.exportSettings(), null, 2);
        $('json').select();
        $('status').textContent = 'Copy the JSON above.';
    };
    $('import').onclick = async () => {
        if ($('json').hidden) {
            $('json').hidden = false;
            $('status').textContent = 'Paste JSON, then press Import JSON again.';
            return;
        }
        try {
            await lab.importSettings(JSON.parse($('json').value));
            $('status').textContent = 'Settings imported.';
        }
        catch (e) {
            $('status').textContent = e.message;
        }
    };
    lab.addEventListener('environment', build);
    function refresh() {
        const paths = lab.visibleSchema().map(field => field.path);
        if (!$('search').value && (paths.length !== controls.size || paths.some(path => !controls.has(path)))) {
            build();
        } else {
            sync();
        }
    }
    lab.addEventListener('settings', refresh);
    build();
    return () => {
        lab.removeEventListener('environment', build);
        lab.removeEventListener('settings', refresh);
        host.remove();
    };
}
