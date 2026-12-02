import { environmentDefaults } from './settings.js';

export const materials = {
    water: {
        color: '#b6e4ed',
        viscosity: 0.035,
        tension: 0.025
    },
    honey: {
        color: '#eaa52b',
        viscosity: 0.32,
        tension: 0.07
    },
    mercury: {
        color: '#c6d3e2',
        viscosity: 0.015,
        tension: 0.16
    },
    ink: {
        color: '#a855f7',
        viscosity: 0.06,
        tension: 0.02
    }
};
export const defaults = {
    editor: {
        enabled: true
    },
    simulation: {
        speed: 1,
        maxParticles: 1800,
        iterations: 3
    },
    physics: {
        gravity: 9.8,
        viscosity: 0.035,
        tension: 0.025
    },
    material: {
        preset: 'water',
        color: '#b6e4ed'
    },
    view: {
        mode: '3D',
        perspective: true,
        orbit: true,
        orbitSpeed: 8,
        tilt: 32,
        zoom: 1
    },
    rendering: {
        resolution: 40,
        roughness: 0.07,
        metalness: 0,
        background: '#080d19',
        glow: 0,
        surface: true,
        opacity: 1,
        transmission: 0.92,
        ior: 1.333
    },
    interaction: {
        radius: 1.2,
        strength: 12,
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
export const schema = [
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
    range('rendering.resolution', 'Surface resolution', 'Rendering', 20, 48, 4),
    range('rendering.roughness', 'Roughness', 'Rendering', 0, 1, .05),
    range('rendering.metalness', 'Metalness', 'Rendering', 0, 1, .05),
    range('chamber.glassThickness', 'Glass thickness', 'Chamber', 0.08, 0.6, 0.02, 'chamber', 'reset'),
    range('chamber.glassRoughness', 'Glass roughness', 'Chamber', 0, 0.4, 0.01, 'chamber', 'reset'),
    range('chamber.glassIOR', 'Glass refractive index', 'Chamber', 1.1, 1.8, 0.01, 'chamber', 'reset'),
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
    range('rendering.opacity', 'Opacity', 'Rendering', .1, 1, .05),
    toggle('rendering.surface', 'Smooth surface', 'Rendering'),
    {
        path: 'interaction.tool',
        label: 'Pointer tool',
        section: 'Interaction',
        type: 'select',
        options: [
            "stir",
            "add",
            "remove"
        ]
    },
    range('interaction.radius', 'Tool radius', 'Interaction', .2, 3, .1),
    range('interaction.strength', 'Force', 'Interaction', 0, 30, 1),
    range('chamber.width', 'Square bowl size', 'Chamber', 6, 16, 1, 'chamber', 'reset'),
    range('chamber.height', 'Height', 'Chamber', 6, 16, 1, 'chamber', 'reset'),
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
    return merge(config, overrides);
}