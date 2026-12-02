import { environmentDefaults } from './settings.js';

export const materials = {
    ferrofluid: {
        color: '#17191e',
        viscosity: 0.18,
        tension: 0.09,
        opacity: 1
    },
    water: {
        color: '#f7fcff',
        viscosity: 0.012,
        tension: 0.008,
        opacity: 0.04
    },
    honey: {
        color: '#eaa52b',
        viscosity: 0.32,
        tension: 0.07,
        opacity: 0.80
    },
    mercury: {
        color: '#e5e7eb',
        viscosity: 0.015,
        tension: 0.16,
        opacity: 1.00
    },
    ink: {
        color: '#a855f7',
        viscosity: 0.06,
        tension: 0.02,
        opacity: 0.95
    }
};
export const defaults = {
    magnetic: {
        enabled: true,
        pattern: 'orbit',
        count: 3,
        strength: 1.65,
        radius: 1.55,
        spacing: 0.48,
        threshold: 0.24,
        sharpness: 2.4,
        speed: 0.24,
        pulse: 0.22,
        response: 8,
        smoothing: 0.12,
        organic: 0.45,
        conserveVolume: true,
        shadows: 0.75,
        occlusion: 0.65,
        reflectiveCaustics: 0.4,
        fieldLines: false,
        showMagnets: false,
        magnetElevation: -0.5,
        choreography: 'continuous',
        macro: false,
        focus: 0.5,
        aperture: 0.45,
        glassRefraction: true
    },
    pool: {
        resolution: '256',
        fill: 0.45,
        waveSpeed: 2,
        damping: 0.995,
        rain: 0.3,
        caustics: 1,
        meniscus: 0.025,
        waves: 0
    },
    editor: {
        enabled: true
    },
    simulation: {
        speed: 1,
        maxParticles: 1000,
        iterations: 2
    },
    physics: {
        gravity: 9.8,
        viscosity: 0.012,
        tension: 0.008
    },
    material: {
        preset: 'water',
        color: '#f7fcff'
    },
    view: {
        mode: '3D',
        perspective: true,
        orbit: true,
        orbitSpeed: 8,
        tilt: 32,
        zoom: 1
    },
    lighting: {
        enabled: true,
        map: 'procedural',
        showBackground: false,
        backgroundIntensity: 1,
        backgroundBlurriness: 0,
        intensity: 1.4,
        rotation: 0,
        ambient: 0.25,
        key: 2.2,
        fill: 1.1,
        exposure: 1,
        seamCorrection: {
            enabled: true,
            blendWidth: 0.03,
            strength: 1,
            borderRemoval: 0
        },
        caustics: {
            enabled: true,
            resolution: '512',
            intensity: 1,
            contrast: 1.2,
            sharpness: 0.85,
            softness: 0.15,
            rate: 30,
            bottom: true,
            walls: false,
            attenuation: 0.2,
            materialAdaptation: true,
            adaptive: true
        }
    },
    rendering: {
        resolution: 36,
        surfaceRate: 24,
        adaptive: true,
        roughness: 0.025,
        metalness: 0,
        background: '#080d19',
        glow: 0,
        surface: true,
        opacity: 0.04,
        transmission: 1,
        ior: 1.333,
        opticalMode: 'physical',
        reflection: 1,
        thickness: 0.65,
        absorptionDistance: 8
    },
    chamber: {
        type: 'square',
        width: 8,
        height: 6,
        depth: 8,
        radius: 4,
        neck: 0.35,
        sides: 6,
        segments: 64,
        glassThickness: 0.22,
        bottomThickness: 0.3,
        glassRoughness: 0.015,
        glassIOR: 1.52,
        reflection: 1.5,
        attenuationDistance: 100,
        dispersion: 0.015,
        color: '#ffffff',
        opacity: 0.025,
        transmission: 1,
        metalness: 0,
        renderMode: 'transmission',
        visible: true,
        frontWall: true,
        edges: false,
        edgeColor: '#b5dce8',
        edgeOpacity: 0.08,
        collisionIterations: 8,
        collisionMargin: 0.105,
        tilt: 0,
        rocking: 0,
        rockingSpeed: 1
    },
    interaction: {
        enabled: true,
        radius: 1.2,
        strength: 12,
        falloff: 1,
        hover: false,
        touchSensitivity: 1,
        cameraControls: true,
        zoomSensitivity: 1,
        rotationSensitivity: 1,
        tool: 'stir'
    }
};
const range = (path, label, section, min, max, step, capability, update = 'live') => {
    return {
        path,
        label,
        section,
        type: 'range',
        min,
        max,
        step,
        capability,
        update
    };
};
const toggle = (path, label, section, capability, update = 'live') => {
    return {
        path,
        label,
        section,
        type: 'checkbox',
        capability,
        update
    };
};
const chamberFields = [
    { path: 'chamber.type', label: 'Shape', type: 'select', options: ['square', 'rectangle', 'cylinder', 'sphere', 'hemisphere', 'funnel', 'hourglass', 'torus', 'polygon', 'none'], subsection: 'Geometry' },
    { ...range('chamber.width', 'Width', 'Chamber', 4, 16, 0.5), subsection: 'Geometry', shapes: ['square', 'rectangle', 'none'] },
    { ...range('chamber.height', 'Height', 'Chamber', 4, 16, 0.5), subsection: 'Geometry', shapes: ['square', 'rectangle', 'cylinder', 'funnel', 'hourglass', 'polygon', 'none'] },
    { ...range('chamber.depth', 'Depth', 'Chamber', 4, 16, 0.5), subsection: 'Geometry', shapes: ['rectangle', 'none'] },
    { ...range('chamber.radius', 'Radius', 'Chamber', 2, 8, 0.25), subsection: 'Geometry', shapes: ['cylinder', 'sphere', 'hemisphere', 'funnel', 'hourglass', 'torus', 'polygon'] },
    { ...range('chamber.neck', 'Neck ratio', 'Chamber', 0.2, 0.9, 0.05), subsection: 'Geometry', shapes: ['funnel', 'hourglass'] },
    { ...range('chamber.sides', 'Sides', 'Chamber', 3, 12, 1), subsection: 'Geometry', shapes: ['polygon'] },
    { ...range('chamber.segments', 'Segments', 'Chamber', 24, 96, 8), subsection: 'Geometry' },
    { ...range('chamber.glassThickness', 'Wall thickness', 'Chamber', 0.05, 0.6, 0.01), subsection: 'Geometry' },
    { ...range('chamber.bottomThickness', 'Bottom thickness', 'Chamber', 0.05, 0.8, 0.01), subsection: 'Geometry' },
    { path: 'chamber.color', label: 'Tint', type: 'color', subsection: 'Material' },
    { ...range('chamber.opacity', 'Opacity', 'Chamber', 0, 1, 0.01), subsection: 'Material' },
    { ...range('chamber.glassRoughness', 'Roughness', 'Chamber', 0, 1, 0.01), subsection: 'Material' },
    { ...range('chamber.metalness', 'Metalness', 'Chamber', 0, 1, 0.01), subsection: 'Material' },
    { ...toggle('chamber.visible', 'Show chamber', 'Chamber'), subsection: 'Appearance' },
    { ...toggle('chamber.frontWall', 'Show front wall', 'Chamber'), subsection: 'Appearance', shapes: ['square', 'rectangle'] },
    { ...toggle('chamber.edges', 'Show edges', 'Chamber'), subsection: 'Appearance' },
    { path: 'chamber.edgeColor', label: 'Edge color', type: 'color', subsection: 'Appearance' },
    { ...range('chamber.edgeOpacity', 'Edge opacity', 'Chamber', 0, 1, 0.01), subsection: 'Appearance' },
    { ...range('chamber.collisionIterations', 'Collision iterations', 'Chamber', 2, 16, 1), subsection: 'Collision Physics' },
    { ...range('chamber.collisionMargin', 'Collision margin', 'Chamber', 0.105, 0.25, 0.005), subsection: 'Collision Physics' },
    { ...range('chamber.tilt', 'Gravity tilt', 'Chamber', -60, 60, 1), subsection: 'Movement', update: 'live' },
    { ...range('chamber.rocking', 'Rocking amplitude', 'Chamber', 0, 45, 1), subsection: 'Movement', update: 'live' },
    { ...range('chamber.rockingSpeed', 'Rocking frequency', 'Chamber', 0.1, 3, 0.1), subsection: 'Movement', update: 'live' },
    { path: 'chamber.renderMode', label: 'Glass rendering', type: 'select', options: ['alpha', 'transmission'], subsection: 'Optical Effects' },
    { ...range('chamber.transmission', 'Transmission', 'Chamber', 0, 1, 0.01), subsection: 'Optical Effects' },
    { ...range('chamber.attenuationDistance', 'Absorption distance', 'Chamber', 1, 200, 1), subsection: 'Optical Effects' },
    { ...range('chamber.dispersion', 'Dispersion', 'Chamber', 0, 0.1, 0.005), subsection: 'Optical Effects' },
    { ...range('chamber.glassIOR', 'Refractive index', 'Chamber', 1, 2, 0.01), subsection: 'Optical Effects' }
].map(field => {
    return { ...field, section: 'Chamber', capability: 'chamber', update: field.subsection === 'Movement' ? 'live' : 'reset' };
});
export const schema = [
    { ...range('magnetic.organic', 'Organic deformation', 'Magnetics', 0, 1, 0.05, 'magnetic'), subsection: 'Surface' },
    { ...range('magnetic.shadows', 'Self-shadowing', 'Magnetics', 0, 1, 0.05, 'magnetic'), subsection: 'Optics' },
    { ...range('magnetic.occlusion', 'Ambient occlusion', 'Magnetics', 0, 1, 0.05, 'magnetic'), subsection: 'Optics' },
    { ...range('magnetic.reflectiveCaustics', 'Reflective caustics', 'Magnetics', 0, 2, 0.05, 'magnetic'), subsection: 'Optics' },
    { ...range('magnetic.magnetElevation', 'Magnet elevation', 'Magnetics', -2, 2, 0.05, 'magnetic'), subsection: 'Visualization' },
    { ...range('magnetic.focus', 'Focal distance', 'Magnetics', 0, 1, 0.01, 'magnetic'), subsection: 'Macro Photography' },
    { ...range('magnetic.aperture', 'Aperture blur', 'Magnetics', 0, 1, 0.05, 'magnetic'), subsection: 'Macro Photography' },
    { ...toggle('magnetic.conserveVolume', 'Conserve volume', 'Magnetics', 'magnetic'), subsection: 'Surface' },
    { ...toggle('magnetic.fieldLines', 'Field lines', 'Magnetics', 'magnetic'), subsection: 'Visualization' },
    { ...toggle('magnetic.showMagnets', 'Visible electromagnets', 'Magnetics', 'magnetic'), subsection: 'Visualization' },
    { ...toggle('magnetic.macro', 'Macro photography', 'Magnetics', 'magnetic'), subsection: 'Macro Photography' },
    { ...toggle('magnetic.glassRefraction', 'Glass refraction', 'Magnetics', 'magnetic'), subsection: 'Optics' },
    { path: 'magnetic.choreography', label: 'Choreography', section: 'Magnetics', subsection: 'Movement', type: 'select', options: ['continuous', 'pulse', 'sweep', 'sequence'], capability: 'magnetic' },
    toggle('magnetic.enabled', 'Magnetic field', 'Magnetics', 'magnetic'),
    { path: 'magnetic.pattern', label: 'Magnet arrangement', section: 'Magnetics', type: 'select', options: ['orbit', 'ring', 'single', 'grid'], capability: 'magnetic' },
    range('magnetic.count', 'Magnet count', 'Magnetics', 1, 8, 1, 'magnetic'),
    range('magnetic.strength', 'Field strength', 'Magnetics', 0, 3, 0.05, 'magnetic'),
    range('magnetic.radius', 'Field radius', 'Magnetics', 0.4, 3, 0.05, 'magnetic'),
    range('magnetic.spacing', 'Spike spacing', 'Magnetics', 0.3, 1.2, 0.02, 'magnetic'),
    range('magnetic.threshold', 'Instability threshold', 'Magnetics', 0.05, 0.8, 0.01, 'magnetic'),
    range('magnetic.sharpness', 'Spike sharpness', 'Magnetics', 1, 4, 0.1, 'magnetic'),
    range('magnetic.speed', 'Magnet movement', 'Magnetics', 0, 1.5, 0.01, 'magnetic'),
    range('magnetic.pulse', 'Field pulsation', 'Magnetics', 0, 0.8, 0.01, 'magnetic'),
    range('magnetic.response', 'Liquid response', 'Magnetics', 1, 15, 0.5, 'magnetic'),
    range('magnetic.smoothing', 'Surface smoothing', 'Magnetics', 0, 0.5, 0.01, 'magnetic'),
    { path: 'pool.resolution', label: 'GPU grid', section: 'Waves', type: 'select', options: ['128', '256', '512'], capability: 'heightfield', update: 'reset' },
    range('pool.fill', 'Water level', 'Waves', 0.15, 0.8, 0.01, 'heightfield', 'reset'),
    range('pool.waveSpeed', 'Wave speed', 'Waves', 0.2, 4, 0.1, 'heightfield'),
    range('pool.damping', 'Wave damping', 'Waves', 0.95, 1, 0.001, 'heightfield'),
    range('pool.rain', 'Rain drops / second', 'Waves', 0, 15, 0.1, 'heightfield'),
    range('pool.waves', 'Wave generator', 'Waves', 0, 1, 0.01, 'heightfield'),
    range('pool.meniscus', 'Meniscus height', 'Waves', 0, 0.1, 0.005, 'heightfield'),
    ...chamberFields,
    { ...toggle('lighting.caustics.enabled', 'Enabled', 'Environmental Lighting', 'heightfield'), subsection: 'Caustics' },
    { ...toggle('lighting.caustics.bottom', 'Bottom projection', 'Environmental Lighting', 'heightfield'), subsection: 'Caustics' },
    { ...toggle('lighting.caustics.walls', 'Wall projection', 'Environmental Lighting', 'heightfield'), subsection: 'Caustics' },
    { ...toggle('lighting.caustics.materialAdaptation', 'Automatic material adaptation', 'Environmental Lighting', 'heightfield'), subsection: 'Caustics' },
    { ...toggle('lighting.caustics.adaptive', 'Adaptive quality', 'Environmental Lighting', 'heightfield'), subsection: 'Caustics' },
    { path: 'lighting.caustics.resolution', label: 'Resolution', section: 'Environmental Lighting', subsection: 'Caustics', type: 'select', options: ['256', '512', '1024'], capability: 'heightfield' },
    { ...range('lighting.caustics.intensity', 'Intensity', 'Environmental Lighting', 0, 2, 0.05, 'heightfield'), subsection: 'Caustics' },
    { ...range('lighting.caustics.contrast', 'Contrast', 'Environmental Lighting', 0.5, 3, 0.05, 'heightfield'), subsection: 'Caustics' },
    { ...range('lighting.caustics.sharpness', 'Sharpness', 'Environmental Lighting', 0, 1, 0.05, 'heightfield'), subsection: 'Caustics' },
    { ...range('lighting.caustics.softness', 'Softness', 'Environmental Lighting', 0, 1, 0.05, 'heightfield'), subsection: 'Caustics' },
    { ...range('lighting.caustics.rate', 'Updates per second', 'Environmental Lighting', 10, 60, 5, 'heightfield'), subsection: 'Caustics' },
    { ...range('lighting.caustics.attenuation', 'Depth attenuation', 'Environmental Lighting', 0, 2, 0.05, 'heightfield'), subsection: 'Caustics' },
    { ...toggle('lighting.seamCorrection.enabled', 'Automatic seam correction', 'Environmental Lighting'), subsection: 'Seam Correction' },
    { ...range('lighting.seamCorrection.blendWidth', 'Blend width (fraction)', 'Environmental Lighting', 0.005, 0.1, 0.005), subsection: 'Seam Correction' },
    { ...range('lighting.seamCorrection.strength', 'Blend strength', 'Environmental Lighting', 0, 1, 0.05), subsection: 'Seam Correction' },
    { ...range('lighting.seamCorrection.borderRemoval', 'Border removal (px)', 'Environmental Lighting', 0, 32, 1), subsection: 'Seam Correction' },
    toggle('lighting.enabled', 'Environment mapping', 'Environmental Lighting'),
    {
        path: 'lighting.map',
        label: 'Environment map',
        section: 'Environmental Lighting',
        type: 'select',
        options: ['procedural']
    },
    toggle('lighting.showBackground', 'Use environment as background', 'Environmental Lighting'),
    range('lighting.backgroundIntensity', 'Background intensity', 'Environmental Lighting', 0, 3, 0.05),
    range('lighting.backgroundBlurriness', 'Background blur', 'Environmental Lighting', 0, 1, 0.01),
    range('lighting.intensity', 'Environment intensity', 'Environmental Lighting', 0, 4, 0.05),
    range('lighting.rotation', 'Environment rotation', 'Environmental Lighting', -180, 180, 1),
    range('lighting.ambient', 'Ambient light', 'Environmental Lighting', 0, 4, 0.05),
    range('lighting.key', 'Key light', 'Environmental Lighting', 0, 8, 0.05),
    range('lighting.fill', 'Fill light', 'Environmental Lighting', 0, 8, 0.05),
    range('lighting.exposure', 'Exposure', 'Environmental Lighting', 0.1, 3, 0.05),
    {
        path: 'rendering.opticalMode',
        label: 'Liquid optics',
        section: 'Rendering',
        type: 'select',
        options: ['physical', 'alpha']
    },
    range('rendering.reflection', 'Liquid reflections', 'Rendering', 0, 3, 0.05),
    range('rendering.thickness', 'Optical thickness', 'Rendering', 0, 4, 0.05),
    range('rendering.absorptionDistance', 'Absorption distance', 'Rendering', 0.1, 30, 0.1),
    {
        ...range('chamber.reflection', 'Glass reflections', 'Chamber', 0, 3, 0.05),
        subsection: 'Optical Effects',
        capability: 'chamber'
    },
    {
        path: 'view.mode',
        label: 'Simulation dimensions',
        section: 'View',
        type: 'select',
        options: ['2D', '3D'],
        update: 'reset'
    },
    toggle('view.perspective', 'Perspective', 'View'),
    toggle('view.orbit', 'Automatic orbit', 'View'),
    range('view.orbitSpeed', 'Orbit speed (degrees/s)', 'View', 0, 30, 1),
    range('view.tilt', 'Tilt', 'View', -60, 60, 1),
    range('view.zoom', 'Zoom', 'View', .5, 3, .05),
    toggle('rendering.adaptive', 'Adaptive surface quality', 'Rendering'),
    range('rendering.surfaceRate', 'Surface updates per second', 'Rendering', 10, 60, 2),
    range('rendering.resolution', 'Surface resolution', 'Rendering', 20, 48, 4),
    range('rendering.roughness', 'Roughness', 'Rendering', 0, 1, .05),
    range('rendering.metalness', 'Metalness', 'Rendering', 0, 1, .05),
    range('rendering.transmission', 'Liquid transmission', 'Rendering', 0, 1, 0.01),
    range('rendering.ior', 'Liquid refractive index', 'Rendering', 1, 2, 0.01),
    range('simulation.speed', 'Speed', 'Simulation', 0, 2, .05),
    range('simulation.maxParticles', 'Particle limit', 'Simulation', 200, 3000, 100),
    range('simulation.iterations', 'Solver iterations', 'Simulation', 1, 6, 1),
    range('physics.gravity', 'Gravity', 'Physics', -15, 20, .1, 'gravity'),
    range('physics.viscosity', 'Viscosity', 'Physics', 0, .5, .005, 'viscosity'),
    range('physics.tension', 'Cohesion', 'Physics', 0, .2, .005, 'cohesion'),
    {
        path: 'material.preset',
        label: 'Material',
        section: 'Material',
        type: 'select',
        options: Object.keys(materials)
    },
    {
        path: 'material.color',
        label: 'Liquid color',
        section: 'Material',
        type: 'color'
    },
    {
        path: 'rendering.background',
        label: 'Background (hex or transparent)',
        section: 'Rendering',
        type: 'text'
    },
    range('rendering.glow', 'Glow', 'Rendering', 0, 2, .05),
    range('rendering.opacity', 'Fluid opacity', 'Material', 0, 1, .01),
    toggle('rendering.surface', 'Smooth surface', 'Rendering'),
    {
        path: 'interaction.tool',
        label: 'Pointer tool',
        section: 'Interaction',
        type: 'select',
        options: [
            "stir",
            "attract",
            "repel",
            "vortex",
            "add",
            "remove"
        ]
    },
    toggle('interaction.enabled', 'Fluid interaction', 'Interaction'),
    toggle('interaction.hover', 'Mouse hover interaction', 'Interaction'),
    toggle('interaction.cameraControls', 'Camera controls', 'Interaction'),
    range('interaction.falloff', 'Force falloff', 'Interaction', 0.5, 4, 0.1),
    range('interaction.touchSensitivity', 'Touch sensitivity', 'Interaction', 0.2, 3, 0.1),
    range('interaction.zoomSensitivity', 'Zoom sensitivity', 'Interaction', 0.2, 3, 0.1),
    range('interaction.rotationSensitivity', 'Rotation sensitivity', 'Interaction', 0.2, 3, 0.1),
    range('interaction.radius', 'Tool radius', 'Interaction', .2, 3, .1),
    range('interaction.strength', 'Force', 'Interaction', 0, 30, 1),
    toggle('emitter.enabled', 'Enabled', 'Emitter', 'emitter'),
    range('emitter.rate', 'Particles / second', 'Emitter', 0, 250, 5, 'emitter'),
    range('emitter.radius', 'Nozzle radius', 'Emitter', .15, 1, .05, 'emitter'),
    toggle('emitter.sway', 'Moving nozzle', 'Emitter', 'emitter'),
    toggle('obstacles.enabled', 'Enabled', 'Obstacles', 'obstacles', 'reset'),
    range('obstacles.radius', 'Radius', 'Obstacles', .3, 1.8, .05, 'obstacles', 'reset')
];
export function merge(a, b) {
    const out = structuredClone(a);
    for (const [k, v] of Object.entries(b ?? {})) {
        if ([
            "__proto__",
            "constructor",
            "prototype"
        ].includes(k)) {
            continue;
        }
        if (v && typeof v === 'object' && !Array.isArray(v)) {
            out[k] = merge(out[k] ?? {}, v);
        }
        else {
            out[k] = v;
        }
    }
    return out;
}
export const get = (o, p) => {
    return p.split('.').reduce((a, k) => {
        return a?.[k];
    }, o);
};
export function set(o, p, v) {
    const keys = p.split('.');
    const last = keys.pop();
    for (const k of keys) {
        o = o[k];
    }
    o[last] = v;
}

export function resolveSettings(id, overrides = {}) {
    if (!Object.hasOwn(environmentDefaults, id)) {
        throw new Error(`Missing default settings for environment: ${id}`);
    }

    const config = merge(defaults, environmentDefaults[id]);
    const selected = overrides.material?.preset ?? config.material.preset;
    const material = materials[selected] ?? materials.water;
    config.material.color = material.color;
    config.physics.viscosity = material.viscosity;
    config.physics.tension = material.tension;
    config.rendering.opacity = material.opacity;
    config.rendering.roughness = selected === 'ferrofluid' ? 0.075 : selected === 'mercury' ? 0.06 : defaults.rendering.roughness;
    config.rendering.metalness = selected === 'mercury' ? 1 : 0;
    config.rendering.transmission = ['mercury', 'ink', 'ferrofluid'].includes(selected) ? 0 : 1;
    config.rendering = merge(config.rendering, environmentDefaults[id].rendering ?? {});
    return merge(config, overrides);
}