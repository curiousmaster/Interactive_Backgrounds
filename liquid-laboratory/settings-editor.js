import { get, resolveSettings } from './environment.js?v=20261202-seam';
const settingHelp = {
    "magnetic.organic": "Distorts the regular spike lattice to create less uniform, more organic peaks.",
    "magnetic.shadows": "Darkens surfaces obstructed by nearby peaks. Higher values strengthen approximate self-shadowing and require GPU sampling.",
    "magnetic.occlusion": "Darkens valleys between peaks to emphasize depth using local surface sampling.",
    "magnetic.reflectiveCaustics": "Controls approximate reflected light patterns on chamber walls; these are not ray traced.",
    "magnetic.magnetElevation": "Moves the displayed electromagnets vertically relative to their reference position.",
    "magnetic.focus": "Moves the macro focus plane through its normalized distance range. GPU-displaced peaks may have imperfect focus.",
    "magnetic.aperture": "Increases out-of-focus blur in macro mode.",
    "magnetic.conserveVolume": "Compensates approximately for liquid displaced into magnetic spikes.",
    "magnetic.fieldLines": "Shows illustrative magnetic field lines, not a full electromagnetic solution.",
    "magnetic.showMagnets": "Shows the animated electromagnet geometry.",
    "magnetic.macro": "Enables depth-of-field postprocessing; adds GPU cost and may misfocus displaced peaks.",
    "magnetic.glassRefraction": "Enables physical glass transmission for the magnetic scene.",
    "magnetic.choreography": "Continuous moves poles normally; pulse varies strength; sweep travels across the chamber; sequence activates poles in succession.",
    "magnetic.enabled": "Enables magnetic surface forcing; disabling allows peaks to relax.",
    "magnetic.pattern": "Orbit moves poles around the center; ring distributes them around a circle; single concentrates the field; grid distributes poles across the surface.",
    "magnetic.count": "Sets the number of magnetic poles, up to eight.",
    "magnetic.strength": "Increases magnetic forcing and generally produces taller peaks.",
    "magnetic.radius": "Controls the spatial reach of each magnetic pole.",
    "magnetic.spacing": "Controls the characteristic distance between peaks; smaller values produce denser patterns.",
    "magnetic.threshold": "Sets the forcing threshold for spike formation; higher values suppress weak peaks.",
    "magnetic.sharpness": "Controls how narrow and pointed the peaks appear.",
    "magnetic.speed": "Controls how quickly magnetic poles move.",
    "magnetic.pulse": "Controls the amplitude of periodic magnetic strength changes.",
    "magnetic.response": "Controls how rapidly the surface approaches its magnetic target shape.",
    "magnetic.smoothing": "Smooths neighboring surface heights, reducing abrupt variations.",
    "pool.resolution": "Sets the square GPU simulation grid size. Higher resolutions capture finer details but increase GPU work.",
    "pool.fill": "Sets the resting liquid height as a fraction of chamber height.",
    "pool.waveSpeed": "Controls how quickly disturbances propagate across the heightfield.",
    "pool.damping": "Controls wave persistence; values closer to one retain motion longer.",
    "pool.rain": "Sets the frequency of randomly generated ripple disturbances.",
    "pool.waves": "Controls the strength of the automatic wave generator.",
    "pool.meniscus": "Controls curvature near the walls; the direction depends on the liquid model.",
    "chamber.type": "Selects the container geometry. Available shapes depend on the simulation engine.",
    "chamber.width": "Sets the interior horizontal width; square chambers use this for depth as well.",
    "chamber.height": "Sets the interior vertical extent.",
    "chamber.depth": "Sets the interior front-to-back dimension.",
    "chamber.radius": "Sets the interior radius of rounded or polygonal chambers.",
    "chamber.neck": "Sets the narrow section size relative to the chamber radius.",
    "chamber.sides": "Sets the number of polygon sides.",
    "chamber.segments": "Controls curved geometry tessellation; more segments improve smoothness at extra geometry cost.",
    "chamber.glassThickness": "Sets the thickness of the chamber walls.",
    "chamber.bottomThickness": "Sets the thickness of the chamber base.",
    "chamber.color": "Sets the glass tint.",
    "chamber.opacity": "Controls glass visibility in alpha mode and its optical appearance in transmission mode.",
    "chamber.glassRoughness": "Controls how blurred glass reflections and transmission appear.",
    "chamber.metalness": "Blends glass shading toward a metallic appearance; ordinary glass should use zero.",
    "chamber.visible": "Shows or hides the rendered chamber.",
    "chamber.frontWall": "Shows or hides the front wall of a rectangular or square chamber.",
    "chamber.edges": "Shows decorative chamber edge outlines.",
    "chamber.edgeColor": "Sets the color of decorative edge outlines.",
    "chamber.edgeOpacity": "Controls the visibility of decorative edge outlines.",
    "chamber.collisionIterations": "Sets collision correction passes; more passes can improve containment at CPU cost.",
    "chamber.collisionMargin": "Sets the clearance used by particle collision constraints.",
    "chamber.tilt": "Tilts the gravity direction relative to the chamber.",
    "chamber.rocking": "Sets the amplitude of oscillating gravity tilt.",
    "chamber.rockingSpeed": "Controls the rate of gravity rocking.",
    "chamber.renderMode": "Alpha uses simple transparency; transmission uses physical glass shading at higher GPU cost.",
    "chamber.transmission": "Controls the fraction of light transmitted by physical glass.",
    "chamber.attenuationDistance": "Controls the distance over which glass tint absorbs light; larger values reduce absorption.",
    "chamber.dispersion": "Controls approximate wavelength-dependent glass refraction.",
    "chamber.glassIOR": "Sets the glass index of refraction; around 1.5 is typical for ordinary glass.",
    "chamber.reflection": "Scales environmental reflections on the glass.",
    "lighting.caustics.enabled": "Enables dynamic projected light concentration patterns.",
    "lighting.caustics.bottom": "Projects transmitted caustics onto the chamber floor.",
    "lighting.caustics.walls": "Enables approximate wall caustics; adds four rendering passes.",
    "lighting.caustics.materialAdaptation": "Adjusts transmitted caustics according to liquid optical properties.",
    "lighting.caustics.adaptive": "Reduces caustic update frequency when rendering performance drops.",
    "lighting.caustics.resolution": "Sets caustic texture dimensions; higher values increase detail, memory and GPU work.",
    "lighting.caustics.intensity": "Scales the strength of projected light patterns.",
    "lighting.caustics.contrast": "Controls the difference between bright and dark caustic regions.",
    "lighting.caustics.sharpness": "Controls how strongly focused light concentrations appear.",
    "lighting.caustics.softness": "Controls filtering of the projected light patterns.",
    "lighting.caustics.rate": "Sets the target caustic updates per second; higher rates cost more GPU time.",
    "lighting.caustics.attenuation": "Controls how much projected light weakens with liquid depth.",
    "lighting.seamCorrection.enabled": "Blends the horizontal panorama edges before generating background and reflection textures. Disable for an already seamless image.",
    "lighting.seamCorrection.blendWidth": "Fraction of image width blended on each edge. 0.03 means 3 percent. Larger values soften broader mismatches but may distort scenery.",
    "lighting.seamCorrection.strength": "Controls edge matching. At 1 the outermost RGB pixels match; at 0 no blending is applied.",
    "lighting.seamCorrection.borderRemoval": "Removes this many pixels from each horizontal edge before blending. Useful for narrow colored borders.",
    "lighting.enabled": "Enables environmental illumination and reflections.",
    "lighting.map": "Selects the procedural studio or an available shared environment image.",
    "lighting.showBackground": "Displays the environment image behind the scene independently of its use for lighting.",
    "lighting.backgroundIntensity": "Scales the brightness of the environment background.",
    "lighting.backgroundBlurriness": "Controls the blur of the environment background.",
    "lighting.intensity": "Scales environmental lighting and reflections.",
    "lighting.rotation": "Rotates the environment around the vertical axis in degrees.",
    "lighting.ambient": "Controls nondirectional fill illumination.",
    "lighting.key": "Controls the main directional light intensity.",
    "lighting.fill": "Controls the secondary fill light intensity.",
    "lighting.exposure": "Adjusts overall rendered exposure.",
    "rendering.opticalMode": "Physical uses optical material shading; alpha uses simpler transparency.",
    "rendering.reflection": "Scales liquid environmental reflections.",
    "rendering.thickness": "Controls the effective optical thickness used in liquid shading.",
    "rendering.absorptionDistance": "Controls the distance over which liquid absorbs light; larger values reduce tint absorption.",
    "view.mode": "Switches between planar 2D and spatial 3D simulation where supported.",
    "view.perspective": "Switches between perspective and orthographic projection.",
    "view.orbit": "Automatically rotates the camera around the scene.",
    "view.orbitSpeed": "Sets automatic camera rotation in degrees per second.",
    "view.tilt": "Adjusts the camera viewing angle in degrees.",
    "view.zoom": "Changes camera magnification.",
    "rendering.adaptive": "Allows particle surface quality to adapt to performance.",
    "rendering.surfaceRate": "Sets the target particle surface reconstruction frequency; higher values cost more CPU work.",
    "rendering.resolution": "Controls particle surface reconstruction detail; higher values increase computation.",
    "rendering.roughness": "Controls reflection blur; lower values give sharper highlights.",
    "rendering.metalness": "Blends liquid shading toward conductor-like reflections.",
    "rendering.transmission": "Controls light transmission through the liquid in supported optical modes.",
    "rendering.ior": "Sets liquid refractive index; water is approximately 1.333.",
    "simulation.speed": "Scales simulation time; zero stops physical advancement.",
    "simulation.maxParticles": "Caps particle count; higher limits increase solver and rendering cost.",
    "simulation.iterations": "Sets particle solver passes; higher values can improve stability at CPU cost.",
    "physics.gravity": "Controls gravitational acceleration; negative values reverse its direction.",
    "physics.viscosity": "Controls resistance to relative particle motion.",
    "physics.tension": "Controls particle cohesion, encouraging liquid to remain together.",
    "material.preset": "Applies the selected liquid material properties, including color and optical or physical parameters.",
    "material.color": "Sets the base liquid color.",
    "rendering.background": "Sets a hex background color or transparent; environment backgrounds may override it.",
    "rendering.glow": "Controls the liquid glow effect.",
    "rendering.opacity": "Controls liquid opacity or optical weighting depending on the active renderer.",
    "rendering.surface": "Switches between reconstructed smooth liquid and particle rendering.",
    "interaction.tool": "Selects the pointer action: stir, attract, repel, vortex, add or remove, where supported.",
    "interaction.enabled": "Enables pointer-driven liquid interaction.",
    "interaction.hover": "Allows mouse interaction without holding a button.",
    "interaction.cameraControls": "Enables pointer and touch camera navigation.",
    "interaction.falloff": "Controls how quickly pointer force decreases away from its center.",
    "interaction.touchSensitivity": "Scales touch-driven liquid interaction.",
    "interaction.zoomSensitivity": "Scales wheel and pinch zoom response.",
    "interaction.rotationSensitivity": "Scales camera rotation gesture response.",
    "interaction.radius": "Sets the spatial extent of the pointer tool.",
    "interaction.strength": "Scales the applied pointer force.",
    "emitter.enabled": "Enables automatic particle emission.",
    "emitter.rate": "Sets the number of particles emitted per second.",
    "emitter.radius": "Sets the emitter nozzle radius.",
    "emitter.sway": "Moves the emitter nozzle automatically.",
    "obstacles.enabled": "Enables obstacles in the particle simulation.",
    "obstacles.radius": "Sets obstacle radius."
};

const sectionHelp = {
    "Magnetics": "Magnetic forcing, surface response and visual effects.",
    "Waves": "Heightfield resolution, liquid level and disturbances.",
    "Chamber": "Container geometry, appearance and collision behavior.",
    "Environmental Lighting": "Environment images, lighting and projected caustics.",
    "Rendering": "Liquid appearance and rendering quality.",
    "View": "Camera projection and movement.",
    "Simulation": "Simulation time and particle solver quality.",
    "Physics": "Particle forces and material behavior.",
    "Material": "Liquid material and appearance.",
    "Interaction": "Pointer and touch tools and camera gestures.",
    "Emitter": "Automatic particle source.",
    "Obstacles": "Particle collision obstacles.",
    "Geometry": "Interior dimensions and wall geometry.",
    "Appearance": "Chamber visibility and decorative outlines.",
    "Collision Physics": "Particle containment constraints.",
    "Movement": "Gravity tilt and rocking.",
    "Optical Effects": "Glass transmission, reflections and absorption.",
    "Seam Correction": "Repairs horizontal panorama discontinuities for the background and reflections. Changes rebuild the environment map after a short delay.",
    "Caustics": "Projected refracted light patterns and quality.",
    "Surface": "Magnetic surface deformation and volume compensation.",
    "Optics": "Magnetic surface lighting and glass effects.",
    "Visualization": "Illustrative field lines and magnet geometry.",
    "Macro Photography": "Depth-of-field controls.",
    "Magnetics/Movement": "Selects magnetic pole choreography.",
    "Chamber/Material": "Controls glass tint, opacity and surface shading."
};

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
    
            #help-panel {
                position: fixed;
                z-index: 20;
                width: min(320px, calc(100vw - 20px));
                max-height: calc(100dvh - 20px);
                overflow: auto;
                color: #e2e8f0;
                background: #101827f5;
                border: 1px solid #53627a;
                border-radius: 10px;
                padding: 14px;
                box-shadow: 0 8px 24px #0006;
                font: 13px/1.5 system-ui;
                pointer-events: none;
            }

            #help-panel h2 {
                margin: 0 0 8px;
                font-size: 15px;
            }

            #help-panel p {
                margin: 6px 0;
                overflow-wrap: anywhere;
            }

            #help-details {
                border-top: 1px solid #43516a;
                margin-top: 10px;
                padding-top: 6px;
            }

            #help-details:empty {
                display: none;
            }

            [hidden] {
                display: none!important;
            }
        </style>
        <div id="help-panel" role="tooltip" hidden>
            <h2 id="help-title"></h2>
            <p id="help-description"></p>
            <div id="help-details"></div>
        </div>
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
    const helpPanel = $('help-panel');
    let activeHelp = null;
    let touchHelp = false;

    function closeHelp() {
        activeHelp = null;
        touchHelp = false;
        helpPanel.hidden = true;
    }

    function positionHelp() {
        if (!activeHelp || !activeHelp.trigger.isConnected || panel.hidden) {
            closeHelp();
            return;
        }
        const anchor = activeHelp.trigger.getBoundingClientRect();
        const bounds = panel.getBoundingClientRect();
        const margin = 10;
        const gap = 12;
        if (anchor.bottom < bounds.top || anchor.top > bounds.bottom || !anchor.width || !anchor.height) {
            closeHelp();
            return;
        }
        const width = helpPanel.offsetWidth;
        const height = helpPanel.offsetHeight;
        let left = bounds.left - width - gap;
        let top = anchor.top;
        if (left < margin) {
            left = Math.max(margin, Math.min(anchor.left, window.innerWidth - width - margin));
            top = anchor.bottom + gap;
            if (top + height > window.innerHeight - margin) {
                top = anchor.top - height - gap;
            }
        }
        helpPanel.style.left = `${Math.max(margin, left)}px`;
        helpPanel.style.top = `${Math.max(margin, Math.min(top, window.innerHeight - height - margin))}px`;
    }

    function openHelp(title, description, field, trigger) {
        activeHelp = { title, description, field, trigger };
        $('help-title').textContent = title;
        $('help-description').textContent = description;
        const details = $('help-details');
        details.replaceChildren();

        function addDetail(label, value) {
            const paragraph = document.createElement('p');
            const heading = document.createElement('strong');
            heading.textContent = `${label}: `;
            paragraph.append(heading, String(value));
            details.append(paragraph);
        }

        if (field) {
            addDetail('Current value', get(lab.config, field.path));
            addDetail('Environment default', get(resolveSettings(lab.environment.id), field.path));
            if (field.type === 'range') {
                addDetail('Range', `${field.min} to ${field.max} (step ${field.step})`);
            } else if (field.type === 'select') {
                addDetail('Options', field.options.map(value => {
                    return field.labels?.[value] ?? value;
                }).join(', '));
            } else if (field.type === 'checkbox') {
                addDetail('Options', 'On / Off');
            }
            addDetail('Update mode', field.update === 'reset' ? 'Restarts simulation' : 'Live setting; some changes may rebuild rendering resources');
        }
        helpPanel.hidden = false;
        positionHelp();
    }

    function bindHelp(trigger, title, description, field = null, touchTarget = trigger) {
        function show() {
            openHelp(title, description ?? title, field, trigger);
        }

        trigger.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
                touchHelp = false;
                show();
            }
        });
        trigger.addEventListener('pointerleave', () => {
            if (!touchHelp && activeHelp?.trigger === trigger) {
                closeHelp();
            }
        });
        trigger.addEventListener('focusin', () => {
            if (trigger.matches(':focus-visible') || trigger.querySelector(':focus-visible')) {
                show();
            }
        });
        trigger.addEventListener('focusout', event => {
            if (!trigger.contains(event.relatedTarget) && activeHelp?.trigger === trigger) {
                closeHelp();
            }
        });
        touchTarget.addEventListener('pointerup', event => {
            if (event.pointerType !== 'touch') {
                return;
            }
            if (touchHelp && activeHelp?.trigger === trigger) {
                closeHelp();
            } else {
                touchHelp = true;
                show();
            }
        });
    }

    function dismissOutside(event) {
        if (activeHelp && !event.composedPath().includes(activeHelp.trigger)) {
            closeHelp();
        }
    }

    function dismissOnEscape(event) {
        if (event.key === 'Escape') {
            closeHelp();
        }
    }

    document.addEventListener('pointerdown', dismissOutside, true);
    document.addEventListener('keydown', dismissOnEscape);
    window.addEventListener('resize', positionHelp);
    panel.addEventListener('scroll', positionHelp, { passive: true });

    let searching = false;
    function build() {
        closeHelp();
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
            if (query && !`${s.label} ${s.section} ${s.subsection ?? ""} ${s.path} ${settingHelp[s.path] ?? ""}`.toLowerCase().includes(query)) {
                continue;
            }
            if (!groups.has(s.section)) {
                const d = document.createElement('details'), summary = document.createElement('summary');
                d.dataset.name = s.section;
                d.open = !!query || opened.has(s.section);
                summary.textContent = s.section;
                bindHelp(summary, s.section, sectionHelp[s.section]);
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
                    bindHelp(summary, s.subsection, sectionHelp[key] ?? sectionHelp[s.subsection]);
                    details.append(summary);
                    parent.append(details);
                    groups.set(key, details);
                }
                parent = groups.get(key);
            }
            const d = parent, label = document.createElement('label'), name = document.createElement('span'), out = document.createElement('output');
            name.textContent = s.label;
            const row = document.createElement('div');
            row.className = 'setting-row';
            bindHelp(row, s.label, s.help ?? settingHelp[s.path] ?? 'No detailed description is available for this setting.', s, name);
            name.addEventListener('click', event => {
                if (touchHelp) {
                    event.preventDefault();
                }
            });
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
                row.append(label, input);
            }
            else {
                label.append(input);
                row.append(label);
            }
            d.append(row);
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
        if (activeHelp) {
            const { title, description, field, trigger } = activeHelp;
            openHelp(title, description, field, trigger);
        }
    }
    $('hide').onclick = () => {
        closeHelp();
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
        closeHelp();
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
        document.removeEventListener('pointerdown', dismissOutside, true);
        document.removeEventListener('keydown', dismissOnEscape);
        window.removeEventListener('resize', positionHelp);
        host.remove();
    };
}