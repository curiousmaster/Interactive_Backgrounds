import { SpatialGrid, stepParticles } from './physics/particle.js';
import { Heightfield } from './physics/heightfield.js';
import { MagneticField } from './physics/magnetic-field.js';
import { WebGLView } from './rendering/renderer.js?v=20261202-seam';
import { Chamber } from './chamber.js';
import * as THREE from 'three';
import { environmentPresets } from './settings.js';
import {
    defaults,
    materials,
    schema,
    get,
    set,
    resolveSettings
} from './environment.js?v=20261202-seam';
const H = .42;
const R = .105;
const DT = 1 / 60;
const clamp = (v, a, b) => {
    return Math.max(a, Math.min(b, v));
};
export class Simulator extends EventTarget {
    constructor(canvas) {
        super();
        this.canvas = canvas;
        this.graphics = new WebGLView(canvas);
        this.grid = new SpatialGrid();
        this.config = structuredClone(defaults);
        this.saved = {};
        this.particles = [];
        this.obstacles = [];
        this.carry = {};
        this.time = 0;
        this.width = 16;
        this.height = 10;
        this.depth = 6;
        this.running = false;
        this.paused = false;
        this.acc = 0;
        this.pointer = null;
        this.contacts = new Map();
        this.bindPointer();
        this.resizeObserver = new ResizeObserver(() => {
            return this.resize();
        });
        this.resizeObserver.observe(canvas);
    }
    async initialize() {
        const r = await fetch(new URL('./manifest.json', import.meta.url), {
            cache: 'no-cache'
        });
        if (!r.ok) {
            throw Error('Manifest unavailable');
        }
        this.manifest = await r.json();
        this.entries = this.manifest.simulations.filter(e => {
            return e.enabled;
        });
        await this.graphics.loadLightingManifest();
        const q = new URLSearchParams(location.search);
        await this.loadEnvironment(q.get('environment') || this.manifest.default);
        if (q.get('editor') === 'false') {
            this.config.editor.enabled = false;
        }
        this.resize();
    }
    async loadEnvironment(id) {
        const entry = this.entries.find(e => {
            return e.id === id;
        });
        if (!entry) {
            throw Error(`Unknown environment: ${id}`);
        }
        const token = this.loadToken = (this.loadToken ?? 0) + 1;
        const mod = (await import(new URL(entry.file, import.meta.url).href)).default;
        if (token !== this.loadToken) {
            return;
        }
        if (mod.id !== id || typeof mod.initialize !== 'function') {
            throw Error('Invalid environment module');
        }
        resolveSettings(id);
        if (this.environment) {
            this.saved[this.environment.id] = structuredClone(this.config);
            this.environment.dispose?.(this);
        }
        this.environment = mod;
        this.config = resolveSettings(id, this.saved[id]);
        if (!this.graphics.lightingMaps.some(entry => {
            return entry.file === this.config.lighting.map;
        })) {
            this.config.lighting.map = 'procedural';
        }
        this.reset();
        this.dispatchEvent(new Event('environment'));
    }
    visibleSchema() {
        return schema.filter(s => {
            if (this.environment.id === 'ferrofluid') {
                if (['pool.waveSpeed', 'pool.damping', 'pool.rain', 'pool.waves', 'material.preset', 'rendering.opacity', 'rendering.transmission'].includes(s.path) || s.subsection === 'Caustics') {
                    return false;
                }
                if (s.path === 'rendering.roughness') {
                    return true;
                }
            }
            if (this.environment.engine === 'heightfield') {
                if (['view.mode', 'simulation.maxParticles', 'simulation.iterations', 'rendering.surface', 'rendering.resolution', 'rendering.surfaceRate', 'rendering.adaptive', 'rendering.opticalMode', 'rendering.thickness', 'rendering.glow', 'rendering.roughness', 'interaction.falloff', 'lighting.ambient', 'lighting.key', 'lighting.fill'].includes(s.path) || s.subsection === 'Collision Physics' || s.subsection === 'Movement') {
                    return false;
                }
            }
            return (!s.capability || this.environment.capabilities.includes(s.capability)) && (!s.shapes || s.shapes.includes(this.config.chamber.type));
        }).map(field => {
            if (this.environment.engine === 'heightfield' && field.path === 'chamber.type') {
                return { ...field, options: ['square', 'rectangle'] };
            }
            if (this.environment.engine === 'heightfield' && field.path === 'interaction.tool') {
                return { ...field, options: ['stir', 'attract', 'repel'] };
            }
            if (this.environment.engine === 'heightfield' && field.path === 'rendering.opacity') {
                return { ...field, label: 'Liquid optical opacity' };
            }
            if (field.path === 'lighting.map') {
                return {
                    ...field,
                    options: this.graphics.lightingMaps.map(entry => {
                        return entry.file;
                    }),
                    labels: Object.fromEntries(this.graphics.lightingMaps.map(entry => {
                        return [entry.file, entry.name];
                    }))
                };
            }
            return field;
        });
    }
    change(path, value) {
        const s = this.visibleSchema().find(s => {
            return s.path === path;
        });
        if (!s) {
            return;
        }
        if (s.type === 'range') {
            if (typeof value !== 'number' || !Number.isFinite(value)) {
                return;
            }
            value = clamp(value, s.min, s.max);
        }
        else if (s.type === 'checkbox') {
            if (typeof value !== 'boolean') {
                return;
            }
        }
        else if (s.type === 'select') {
            if (!s.options.includes(value)) {
                return;
            }
        }
        else if (typeof value !== 'string' || (s.type === 'color' && !/^#[0-9a-f]{6}$/i.test(value)) || (s.type === 'text' && !/^(transparent|#[0-9a-f]{6}([0-9a-f]{2})?)$/i.test(value))) {
            return;
        }
        set(this.config, path, value);
        if (path === 'material.preset') {
            const m = materials[value];
            this.config.material.color = m.color;
            this.config.physics.viscosity = m.viscosity;
            this.config.physics.tension = m.tension;
            this.config.rendering.opacity = m.opacity;
            this.config.rendering.roughness = value === 'ferrofluid' ? 0.075 : value === 'mercury' ? 0.06 : 0.025;
            this.config.rendering.metalness = value === 'mercury' ? 1 : 0;
            this.config.rendering.transmission = ['mercury', 'ink', 'ferrofluid'].includes(value) ? 0 : 1;
        }
        if (s.update === 'reset') {
            this.reset();
        }
        this.environment.onSettingsChanged?.(this, path, value);
        this.dispatchEvent(new Event('settings'));
    }
    reset() {
        this.pool?.dispose();
        this.pool = null;
        this.particles = [];
        this.obstacles = [];
        this.carry = {};
        this.time = 0;
        this.acc = 0;
        this.pointer = null;
        this.chamber = new Chamber(this.config.chamber, this.config.view.mode === '2D');
        this.setBounds(this.chamber.width, this.chamber.height, this.chamber.depth);
        if (this.environment.engine === 'heightfield') {
            const Solver = this.environment.id === 'ferrofluid' ? MagneticField : Heightfield;
            this.pool = new Solver(this.graphics.renderer, this.config.pool.resolution);
        }
        this.environment.initialize(this);
        this.graphics.rebuild(this);
        this.resize();
    }
    resetDefaults() {
        this.config = resolveSettings(this.environment.id);
        this.reset();
        this.dispatchEvent(new Event('settings'));
    }
    exportSettings() {
        return {
            version: 1,
            environment: this.environment.id,
            settings: structuredClone(this.config)
        };
    }
    async importSettings(data) {
        if (data.version !== 1 || !data.settings || typeof data.settings !== 'object') {
            throw Error('Invalid settings');
        }
        if (data.environment !== this.environment.id) {
            await this.loadEnvironment(data.environment);
        }
        const material = get(data.settings, 'material.preset');
        if (material !== undefined) {
            this.change('material.preset', material);
        }
        for (const s of this.visibleSchema()) {
            if (s.path === 'material.preset') {
                continue;
            }
            const v = get(data.settings, s.path);
            if (v !== undefined) {
                this.change(s.path, v);
            }
        }
        this.reset();
    }
    getPresets() {
        return environmentPresets[this.environment.id] ?? {};
    }
    applyPreset(id) {
        const presets = this.getPresets();
        if (!Object.hasOwn(presets, id)) {
            throw new Error('Unknown preset');
        }
        this.config = resolveSettings(this.environment.id, presets[id].settings);
        this.reset();
        this.dispatchEvent(new Event('settings'));
    }
    setBounds(w, h, d = 6) {
        this.width = w;
        this.height = h;
        this.depth = d;
    }
    addObstacle(x, y, r) {
        this.obstacles.push({
            x,
            y,
            r
        });
    }
    addParticle({ x, y, z = 0, vx = 0, vy = 0, vz = 0 }) {
        if (this.particles.length < this.config.simulation.maxParticles) {
            const particle = {
                x,
                y,
                z: this.config.view.mode === '3D' ? z : 0,
                vx,
                vy,
                vz,
                ox: x,
                oy: y,
                oz: z
            };
            this.collide(particle);
            particle.ox = particle.x;
            particle.oy = particle.y;
            particle.oz = particle.z;
            this.particles.push(particle);
        }
    }
    addVolume(x, y, w, h) {
        const layers = this.config.view.mode === '3D' ? 4 : 1;
        for (let k = 0; k < layers; k++) {
            for (let j = 0; j < h; j += R * 2) {
                for (let i = 0; i < w; i += R * 2) {
                    this.addParticle({
                        x: x + i,
                        y: y + j,
                        z: (k - (layers - 1) / 2) * R * 2
                    });
                }
            }
        }
    }
    emit(id, rate, dt, make) {
        let n = (this.carry[id] ?? 0) + rate * dt;
        while (n >= 1) {
            this.addParticle(make());
            n--;
        }
        this.carry[id] = n;
    }
    collide(p) {
        this.chamber.constrain(p, this.config.chamber.collisionMargin);
        for (const o of this.obstacles) {
            let dx = p.x - o.x;
            let dy = p.y - o.y;
            const dz = p.z;
            let d = Math.hypot(dx, dy, dz);
            const r = o.r + R;
            if (d < r) {
                if (d < 1e-8) {
                    dx = 1;
                    dy = 0;
                    d = 1;
                }
                p.x = o.x + dx / d * r;
                p.y = o.y + dy / d * r;
                p.z = dz / d * r;
            }
        }
        this.chamber.constrain(p, this.config.chamber.collisionMargin);
    }
    step(dt) {
        if (this.pool) {
            this.time += dt;
            this.pool.step(this, dt);
        }
        else {
            stepParticles.call(this, dt);
        }
    }
    resize() {
        this.graphics.resize();
    }
    render() {
        this.graphics.render(this);
    }
    bindPointer() {
        const canvas = this.canvas;
        const contacts = this.contacts;
        const sample = event => {
            return {
                x: event.clientX,
                y: event.clientY,
                button: event.button,
                type: event.pointerType
            };
        };
        const fluid = event => {
            const point = this.graphics.pick(event, this);
            const previous = this.pointer;
            const now = performance.now();
            const dt = Math.max(0.008, (now - (previous?.time ?? now)) / 1000);
            const sensitivity = event.pointerType === 'touch' ? this.config.interaction.touchSensitivity : 1;
            const velocity = axis => {
                if (!previous || previous.id !== event.pointerId) {
                    return 0;
                }
                return clamp((point[axis] - previous[axis]) / dt * sensitivity, -12, 12);
            };
            this.pointer = {
                ...point,
                id: event.pointerId,
                time: now,
                vx: velocity('x'),
                vy: velocity('y'),
                vz: velocity('z')
            };
        };
        const zoom = factor => {
            this.config.view.zoom = clamp(this.config.view.zoom * factor, 0.5, 3);
        };
        const rotate = (dx, dy) => {
            if (this.config.view.mode !== '3D') {
                return;
            }
            const sensitivity = this.config.interaction.rotationSensitivity;
            this.config.view.orbit = false;
            this.graphics.angle -= dx * 0.008 * sensitivity;
            this.config.view.tilt = clamp(this.config.view.tilt + dy * 0.3 * sensitivity, -60, 60);
        };
        const pan = (dx, dy) => {
            const camera = this.graphics.camera;
            const scale = this.graphics.cameraSpan / Math.max(1, canvas.clientHeight);
            const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
            const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
            this.graphics.target.addScaledVector(right, -dx * scale);
            this.graphics.target.addScaledVector(up, dy * scale);
        };
        const center = points => {
            const result = { x: 0, y: 0 };
            for (const point of points) {
                result.x += point.x / points.length;
                result.y += point.y / points.length;
            }
            return result;
        };
        const release = event => {
            contacts.delete(event.pointerId);
            this.pointer = null;
            this.dispatchEvent(new Event('settings'));
        };
        this.handlers = {
            pointerdown: event => {
                if (!this.chamber) {
                    return;
                }
                event.preventDefault();
                contacts.set(event.pointerId, sample(event));
                canvas.setPointerCapture(event.pointerId);
                this.pointer = null;
                if (contacts.size === 1 && event.button === 0 && this.config.interaction.enabled) {
                    fluid(event);
                }
            },
            pointermove: event => {
                if (!this.chamber) {
                    return;
                }
                const settings = this.config.interaction;
                const previous = contacts.get(event.pointerId);
                if (!previous) {
                    if (!contacts.size && event.pointerType === 'mouse' && settings.enabled && settings.hover && ['stir', 'attract', 'repel', 'vortex'].includes(settings.tool)) {
                        fluid(event);
                    }
                    return;
                }
                const before = [...contacts.values()];
                const current = sample(event);
                current.button = previous.button;
                contacts.set(event.pointerId, current);
                const after = [...contacts.values()];
                const dx = current.x - previous.x;
                const dy = current.y - previous.y;
                if (contacts.size > 1 || previous.button !== 0) {
                    this.pointer = null;
                    if (!settings.cameraControls) {
                        return;
                    }
                    if (contacts.size === 2) {
                        const oldCenter = center(before);
                        const newCenter = center(after);
                        const oldDistance = Math.hypot(before[0].x - before[1].x, before[0].y - before[1].y);
                        const newDistance = Math.hypot(after[0].x - after[1].x, after[0].y - after[1].y);
                        if (oldDistance > 2 && newDistance > 2) {
                            zoom(Math.pow(newDistance / oldDistance, settings.zoomSensitivity));
                        }
                        rotate(newCenter.x - oldCenter.x, newCenter.y - oldCenter.y);
                    }
                    else if (contacts.size >= 3 || previous.button === 1) {
                        const oldCenter = center(before);
                        const newCenter = center(after);
                        pan(newCenter.x - oldCenter.x, newCenter.y - oldCenter.y);
                    }
                    else if (previous.button === 2) {
                        rotate(dx, dy);
                    }
                }
                else if (settings.enabled) {
                    fluid(event);
                }
            },
            pointerup: release,
            pointercancel: release,
            lostpointercapture: release,
            pointerleave: () => {
                if (!contacts.size) {
                    this.pointer = null;
                }
            },
            contextmenu: event => {
                event.preventDefault();
            },
            wheel: event => {
                if (!this.config.interaction.cameraControls) {
                    return;
                }
                event.preventDefault();
                const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1;
                zoom(Math.exp(-event.deltaY * unit * 0.001 * this.config.interaction.zoomSensitivity));
                this.dispatchEvent(new Event('settings'));
            }
        };
        for (const [name, handler] of Object.entries(this.handlers)) {
            canvas.addEventListener(name, handler, { passive: false });
        }
    }
    start() {
        if (this.running) {
            return;
        }
        this.running = true;
        let last = performance.now();
        const tick = now => {
            if (!this.running) {
                return;
            }
            const elapsed = Math.min(.1, (now - last) / 1000);
            last = now;
            this.fps = (this.fps || 60) * .9 + .1 / Math.max(.001, elapsed);
            if (!this.paused) {
                this.acc += elapsed * this.config.simulation.speed;
                let n = 0;
                while (this.acc >= DT && n++ < 2) {
                    this.step(DT);
                    this.acc -= DT;
                }
                if (n >= 2) {
                    this.acc = 0;
                }
            }
            this.render();
            this.frame = requestAnimationFrame(tick);
        };
        this.frame = requestAnimationFrame(tick);
    }
    dispose() {
        this.running = false;
        cancelAnimationFrame(this.frame);
        this.resizeObserver.disconnect();
        for (const [k, v] of Object.entries(this.handlers)) {
            this.canvas.removeEventListener(k, v);
        }
        this.environment?.dispose?.(this);
        this.pool?.dispose();
        this.graphics.dispose();
    }
}