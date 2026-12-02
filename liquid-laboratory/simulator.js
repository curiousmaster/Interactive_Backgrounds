import { Chamber } from './chamber.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { environmentPresets } from './settings.js';
import {
    defaults,
    materials,
    schema,
    get,
    set,
    resolveSettings
} from './environment.js';
const H = .42;
const R = .105;
const DT = 1 / 60;
const clamp = (v, a, b) => {
    return Math.max(a, Math.min(b, v));
};
class SpatialGrid {
    constructor() {
        this.cells = new Map();
        this.pool = [];
        this.neighbors = [];
    }
    build(ps) {
        for (const cell of this.cells.values()) {
            cell.length = 0;
            this.pool.push(cell);
        }
        this.cells.clear();
        for (const p of ps) {
            const k = this.key(Math.floor(p.x / H), Math.floor(p.y / H), Math.floor(p.z / H));
            if (!this.cells.has(k)) {
                this.cells.set(k, this.pool.pop() ?? []);
            }
            this.cells.get(k).push(p);
        }
    }
    key(x, y, z) {
        return x + y * 65536 + z * 4294967296;
    }
    near(p) {
        const x = Math.floor(p.x / H);
        const y = Math.floor(p.y / H);
        const z = Math.floor(p.z / H);
        const out = this.neighbors;
        out.length = 0;
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                for (let k = -1; k <= 1; k++) {
                    const cell = this.cells.get(this.key(x + i, y + j, z + k));
                    if (cell) {
                        for (const particle of cell) {
                            out.push(particle);
                        }
                    }
                }
            }
        }
        return out;
    }
}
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
            return (!s.capability || this.environment.capabilities.includes(s.capability)) && (!s.shapes || s.shapes.includes(this.config.chamber.type));
        }).map(field => {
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
            this.config.rendering.metalness = value === 'mercury' ? 1 : 0;
            this.config.rendering.transmission = value === 'mercury' || value === 'ink' ? 0 : 1;
        }
        if (s.update === 'reset') {
            this.reset();
        }
        this.environment.onSettingsChanged?.(this, path, value);
        this.dispatchEvent(new Event('settings'));
    }
    reset() {
        this.particles = [];
        this.obstacles = [];
        this.carry = {};
        this.time = 0;
        this.acc = 0;
        this.pointer = null;
        this.chamber = new Chamber(this.config.chamber, this.config.view.mode === '2D');
        this.setBounds(this.chamber.width, this.chamber.height, this.chamber.depth);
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
        const c = this.config;
        this.time += dt;
        this.environment.update?.(this, dt);
        const ps = this.particles;
        if (ps.length > c.simulation.maxParticles) {
            ps.splice(c.simulation.maxParticles);
        }
        const m = c.interaction.enabled ? this.pointer : null;
        if (m && c.interaction.tool === 'add') {
            this.emit('pointer', 120, dt, () => {
                return {
                    x: m.x + (Math.random() - .5) * .4,
                    y: m.y + (Math.random() - .5) * .4,
                    z: m.z
                };
            });
        }
        if (m && c.interaction.tool === 'remove') {
            this.particles = this.particles.filter(p => {
                return Math.hypot(p.x - m.x, p.y - m.y, p.z - m.z) > c.interaction.radius;
            });
        }
        const a = this.particles;
        const tilt = THREE.MathUtils.degToRad(c.chamber.tilt + c.chamber.rocking * Math.sin(this.time * c.chamber.rockingSpeed * Math.PI * 2));
        for (const p of a) {
            p.ox = p.x;
            p.oy = p.y;
            p.oz = p.z;
            p.vx += Math.sin(tilt) * c.physics.gravity * dt;
            p.vy -= Math.cos(tilt) * c.physics.gravity * dt;
            if (m) {
                const dx = m.x - p.x;
                const dy = m.y - p.y;
                const dz = m.z - p.z;
                const distance = Math.hypot(dx, dy, dz);
                const weight = Math.pow(
                    Math.max(0, 1 - distance / c.interaction.radius),
                    c.interaction.falloff
                );
                const force = weight * c.interaction.strength * dt;
                const tool = c.interaction.tool;
                if (tool === 'stir') {
                    const decay = Math.exp(-Math.max(0, performance.now() - m.time) / 100);
                    p.vx += m.vx * force * decay;
                    p.vy += m.vy * force * decay;
                    p.vz += m.vz * force * decay;
                }
                else if (distance > 0.0001) {
                    if (tool === 'attract' || tool === 'repel') {
                        const direction = tool === 'attract' ? 1 : -1;
                        p.vx += direction * dx / distance * force;
                        p.vy += direction * dy / distance * force;
                        p.vz += direction * dz / distance * force;
                    }
                    else if (tool === 'vortex') {
                        p.vx -= dy / distance * force;
                        p.vy += dx / distance * force;
                    }
                }
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.z += p.vz * dt;
            this.collide(p);
        }
        // Double-density relaxation: approximate incompressibility and cohesion.
        for (let it = 0; it < c.simulation.iterations; it++) {
            this.grid.build(a);
            for (const p of a) {
                const ns = [];
                let density = 0, near = 0;
                for (const q of this.grid.near(p)) {
                    if (q === p) {
                        continue;
                    }
                    const dx = q.x - p.x;
                    const dy = q.y - p.y;
                    const dz = q.z - p.z;
                    const d = Math.hypot(dx, dy, dz);
                    if (d > 1e-7 && d < H) {
                        const w = 1 - d / H;
                        density += w * w;
                        near += w * w * w;
                        ns.push({
                            q,
                            dx: dx / d,
                            dy: dy / d,
                            dz: dz / d,
                            w
                        });
                    }
                }
                const restDensity = c.view.mode === '3D' ? 3.5 : 2.1;
                const pressure = clamp((density - restDensity) * .025, -c.physics.tension * .1, .08);
                const pn = Math.min(.09, near * .035);
                let sx = 0;
                let sy = 0;
                let sz = 0;
                for (const n of ns) {
                    const f = (pressure * n.w + pn * n.w * n.w) * .5;
                    const dx = n.dx * f;
                    const dy = n.dy * f;
                    const dz = n.dz * f;
                    n.q.x += dx;
                    n.q.y += dy;
                    n.q.z += dz;
                    sz -= dz;
                    sx -= dx;
                    sy -= dy;
                }
                p.x += sx;
                p.y += sy;
                p.z += sz;
            }
            for (const p of a) {
                this.collide(p);
            }
        }
        for (const p of a) {
            p.vx = clamp((p.x - p.ox) / dt, -18, 18) * .995;
            p.vy = clamp((p.y - p.oy) / dt, -18, 18) * .995;
            p.vz = clamp((p.z - p.oz) / dt, -18, 18) * .995;
        }
        this.grid.build(a);
        const velocities = a.map(p => {
            let x = 0;
            let y = 0;
            let z = 0;
            let w = 0;
            for (const q of this.grid.near(p)) {
                const k = Math.max(0, 1 - Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) / H);
                x += q.vx * k;
                y += q.vy * k;
                z += q.vz * k;
                w += k;
            }
            return [
                p.vx + (x / Math.max(w, 1) - p.vx) * c.physics.viscosity,
                p.vy + (y / Math.max(w, 1) - p.vy) * c.physics.viscosity,
                p.vz + (z / Math.max(w, 1) - p.vz) * c.physics.viscosity
            ];
        });
        a.forEach((p, i) => {
            [
                p.vx,
                p.vy,
                p.vz
            ] = velocities[i];
        });
        if (m) {
            m.vx *= .85;
            m.vy *= .85;
            m.vz *= .85;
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
        this.graphics.dispose();
    }
}

class WebGLView {
    constructor(canvas) {
        this.canvas = canvas;
        this.renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1;
        this.renderer.localClippingEnabled = true;
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.scene = new THREE.Scene();
        const room = new RoomEnvironment();
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this.environmentMap = pmrem.fromScene(room, 0.04);
        this.scene.environment = this.environmentMap.texture;
        room.dispose();
        pmrem.dispose();
        this.lightingMaps = [{ name: 'Procedural studio', file: 'procedural' }];
        this.lightingRoot = new URL('../environments/', import.meta.url);
        this.lightingToken = 0;
        this.requestedMap = null;
        this.loadedMap = null;
        this.lightingError = '';
        this.perspective = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
        this.orthographic = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
        this.camera = this.perspective;
        this.ambientLight = new THREE.HemisphereLight(0xdcecff, 0x38435b, 2);
        this.scene.add(this.ambientLight);
        this.directLights = [];
        for (const [x, y, z, intensity] of [[-8, 12, 10, 4], [8, 4, -10, 3]]) {
            const light = new THREE.DirectionalLight(0xffffff, intensity);
            light.position.set(x, y, z);
            this.scene.add(light);
            this.directLights.push(light);
        }
        this.group = new THREE.Group();
        this.scene.add(this.group);
        this.matrix = new THREE.Matrix4();
        this.raycaster = new THREE.Raycaster();
        this.angle = Math.PI / 4;
        this.target = new THREE.Vector3();
        this.cameraSpan = 10;
        this.last = performance.now();
        this.frame = 0;
        this.hud = document.createElement('div');
        Object.assign(this.hud.style, {
            position: 'fixed',
            bottom: '12px',
            left: '12px',
            color: '#aebed4',
            font: '13px system-ui',
            pointerEvents: 'none'
        });
        document.body.append(this.hud);
    }

    async loadLightingManifest() {
        try {
            const response = await fetch(new URL('environments.json', this.lightingRoot));
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            const manifest = await response.json();
            const entries = Array.isArray(manifest) ? manifest : manifest.environments;
            if (!Array.isArray(entries)) {
                throw new Error('Invalid environment manifest');
            }
            for (const entry of entries) {
                if (typeof entry.name !== 'string' || typeof entry.file !== 'string' ||
                    !/^[a-z0-9_.-]+\.(png|jpe?g|webp)$/i.test(entry.file)) {
                    continue;
                }
                if (!this.lightingMaps.some(item => {
                    return item.file === entry.file;
                })) {
                    this.lightingMaps.push({ name: entry.name, file: entry.file });
                }
            }
        }
        catch (error) {
            this.lightingError = `Environment manifest: ${error.message}`;
            console.warn(this.lightingError);
        }
    }

    async selectLightingMap(file) {
        this.requestedMap = file;
        const token = ++this.lightingToken;
        if (file === 'procedural' || !this.lightingMaps.some(entry => {
            return entry.file === file;
        })) {
            this.scene.environment = this.environmentMap.texture;
            this.loadedMap?.dispose();
            this.loadedMap = null;
            return;
        }
        let texture;
        let generator;
        try {
            texture = await new THREE.TextureLoader().loadAsync(new URL(file, this.lightingRoot).href);
            if (token !== this.lightingToken) {
                return;
            }
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.mapping = THREE.EquirectangularReflectionMapping;
            generator = new THREE.PMREMGenerator(this.renderer);
            const target = generator.fromEquirectangular(texture);
            this.loadedMap?.dispose();
            this.loadedMap = target;
            this.lightingError = '';
        }
        catch (error) {
            if (token === this.lightingToken) {
                this.loadedMap?.dispose();
                this.loadedMap = null;
                this.lightingError = `Environment map: ${error.message}`;
                console.warn(this.lightingError);
            }
        }
        finally {
            texture?.dispose();
            generator?.dispose();
        }
    }

    updateLighting(lab) {
        const lighting = lab.config.lighting;
        if (lighting.map !== this.requestedMap) {
            void this.selectLightingMap(lighting.map);
        }
        this.scene.environment = lighting.enabled
            ? (this.loadedMap ?? this.environmentMap).texture
            : null;
        this.scene.environmentIntensity = lighting.intensity;
        this.scene.environmentRotation.y = THREE.MathUtils.degToRad(lighting.rotation);
        this.ambientLight.intensity = lighting.ambient;
        this.directLights[0].intensity = lighting.key;
        this.directLights[1].intensity = lighting.fill;
        this.renderer.toneMappingExposure = lighting.exposure;
        for (const object of this.group.children) {
            if (object.userData.chamberGlass) {
                object.material.envMapIntensity = lab.config.chamber.reflection;
            }
        }
    }

    clearGroup() {
        for (const object of [...this.group.children]) {
            object.geometry?.dispose();
            object.material?.dispose();
            this.group.remove(object);
        }
    }

    rebuild(lab) {
        this.clearGroup();
        const depth = lab.config.view.mode === '3D' ? lab.depth : 0.6;
        const thickness = lab.config.chamber.glassThickness;
        const width = lab.width;
        const height = lab.height;
        lab.chamber.build(this.group);
        this.clipPlanes = [];
        if (['square', 'rectangle'].includes(lab.config.chamber.type)) {
            this.clipPlanes = [
                new THREE.Plane(new THREE.Vector3(1, 0, 0), width / 2),
                new THREE.Plane(new THREE.Vector3(-1, 0, 0), width / 2),
                new THREE.Plane(new THREE.Vector3(0, 1, 0), height / 2),
                new THREE.Plane(new THREE.Vector3(0, -1, 0), height / 2),
                new THREE.Plane(new THREE.Vector3(0, 0, 1), depth / 2),
                new THREE.Plane(new THREE.Vector3(0, 0, -1), depth / 2)
            ];
        }
        for (const obstacle of lab.obstacles) {
            const mesh = new THREE.Mesh(
                new THREE.SphereGeometry(obstacle.r, 24, 16),
                new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35 })
            );
            mesh.position.set(obstacle.x, obstacle.y, 0);
            this.group.add(mesh);
        }
        this.drops = new THREE.InstancedMesh(
            new THREE.SphereGeometry(R, 12, 8),
            new THREE.MeshPhysicalMaterial(),
            3000
        );
        this.drops.frustumCulled = false;
        this.group.add(this.drops);
        this.surface = null;
        this.resolution = 0;
        this.surfaceTime = -Infinity;
        this.mask = null;
        this.surfaceCost = 0;
        this.angle = Math.PI / 4;
        this.target.set(0, 0, 0);
    }

    resize() {
        const width = Math.max(1, this.canvas.clientWidth);
        const height = Math.max(1, this.canvas.clientHeight);
        this.renderer.setSize(width, height, false);
        this.aspect = width / height;
    }

    updateCamera(lab) {
        const view = lab.config.view;
        const now = performance.now();
        const dt = Math.min(0.1, (now - this.last) / 1000);
        this.last = now;
        const threeD = view.mode === '3D';
        if (threeD && view.orbit && !lab.pointer && !lab.contacts.size) {
            this.angle += THREE.MathUtils.degToRad(view.orbitSpeed) * dt;
        }
        const angle = threeD ? this.angle : 0;
        const tilt = threeD ? THREE.MathUtils.degToRad(view.tilt) : 0;
        const aspect = this.aspect || 1;
        const span = Math.max(lab.height + 2, (lab.width + 2) / aspect, threeD ? lab.depth + 2 : 0);
        const distance = span * 1.65 / view.zoom;
        this.camera = threeD && view.perspective ? this.perspective : this.orthographic;
        this.perspective.aspect = aspect;
        const half = span * 0.65 / view.zoom;
        this.orthographic.left = -half * aspect;
        this.orthographic.right = half * aspect;
        this.orthographic.top = half;
        this.orthographic.bottom = -half;
        this.camera.position.set(
            Math.sin(angle) * Math.cos(tilt) * distance,
            Math.sin(tilt) * distance,
            Math.cos(angle) * Math.cos(tilt) * distance
        );
        this.camera.position.add(this.target);
        this.camera.lookAt(this.target);
        this.cameraSpan = this.camera === this.perspective ? 2 * distance * Math.tan(THREE.MathUtils.degToRad(this.perspective.fov / 2)) : 2 * half;
        this.camera.updateProjectionMatrix();
        this.camera.updateMatrixWorld();
    }

    updateMaterial(material, lab) {
        const config = lab.config;
        material.color.set(config.material.color);
        material.emissive.set(config.material.color);
        material.emissiveIntensity = config.rendering.glow * 0.22;
        material.roughness = config.rendering.roughness;
        material.metalness = config.rendering.metalness;
        const optics = config.rendering;
        const physical = config.view.mode === '3D' && optics.opticalMode === 'physical' &&
            optics.transmission > 0 && optics.metalness < 1 && optics.opacity > 0;
        const transmission = physical ? optics.transmission * (1 - optics.metalness) * (1 - optics.opacity) : 0;
        const transparent = !physical && optics.opacity < 1;
        const previousTransmission = material.transmission > 0;
        material.opacity = physical ? 1 : optics.opacity;
        material.transmission = transmission;
        material.ior = optics.ior;
        material.thickness = optics.thickness;
        material.attenuationColor.set(config.material.color);
        material.attenuationDistance = optics.absorptionDistance;
        material.envMapIntensity = optics.reflection;
        if (material.transparent !== transparent || previousTransmission !== (transmission > 0)) {
            material.transparent = transparent;
            material.needsUpdate = true;
        }
        material.depthWrite = !transparent;
        material.clippingPlanes = this.clipPlanes;
    }

    updateSurface(lab) {
        const now = performance.now();
        const settings = lab.config.rendering;
        const interval = 1000 / settings.surfaceRate;
        if (this.surface && now - this.surfaceTime < Math.max(interval, settings.adaptive ? this.surfaceCost * 3 : 0)) {
            this.updateMaterial(this.surface.material, lab);
            this.surface.visible = true;
            return;
        }
        this.surfaceTime = now;
        const resolution = Math.round(settings.resolution);
        if (!this.surface || resolution !== this.resolution) {
            if (this.surface) {
                this.group.remove(this.surface);
                this.surface.geometry.dispose();
                this.surface.material.dispose();
            }
            this.surface = new MarchingCubes(
                resolution,
                new THREE.MeshPhysicalMaterial(),
                false,
                false,
                100000
            );
            this.surface.frustumCulled = false;
            this.group.add(this.surface);
            this.resolution = resolution;
            this.mask = null;
        }
        const size = Math.max(lab.width, lab.height, lab.depth) + 2;
        this.surface.scale.setScalar(size / 2);
        this.surface.reset();
        const strength = 80 * Math.pow(0.43 / size, 2);
        for (const particle of lab.particles) {
            this.surface.addBall(
                particle.x / size + 0.5,
                particle.y / size + 0.5,
                particle.z / size + 0.5,
                strength,
                12
            );
        }
        // Keep the scalar field inside the same inner bounds as the solver.
        const field = this.surface.field;
        if (!this.mask) {
            this.mask = [];
            for (let z = 0; z < resolution; z++) {
                for (let y = 0; y < resolution; y++) {
                    for (let x = 0; x < resolution; x++) {
                        const wx = (x / resolution - 0.5) * size;
                        const wy = (y / resolution - 0.5) * size;
                        const wz = (z / resolution - 0.5) * size;
                        if (lab.chamber.distance(wx, wy, wz) > 0) {
                            this.mask.push(x + y * resolution + z * resolution * resolution);
                        }
                    }
                }
            }
        }
        for (const index of this.mask) {
            field[index] = 0;
        }
        this.surface.update();
        this.surfaceCost = this.surfaceCost * 0.8 + (performance.now() - now) * 0.2;
        this.updateMaterial(this.surface.material, lab);
        this.surface.visible = true;
    }

    render(lab) {
        this.updateCamera(lab);
        this.updateLighting(lab);
        const background = lab.config.rendering.background;
        const alpha = background === 'transparent' ? 0 : background.length === 9 ? parseInt(background.slice(7), 16) / 255 : 1;
        this.renderer.setClearColor(background === 'transparent' ? 0 : background.slice(0, 7), alpha);
        const surfaceMode = lab.config.rendering.surface && lab.config.view.mode === '3D';
        this.drops.visible = !surfaceMode;
        if (surfaceMode) {
            this.updateSurface(lab);
        }
        else if (this.surface) {
            this.surface.visible = false;
        }
        if (!surfaceMode) {
            this.drops.count = Math.min(lab.particles.length, 3000);
            for (let i = 0; i < this.drops.count; i++) {
                const particle = lab.particles[i];
                this.matrix.makeTranslation(particle.x, particle.y, particle.z);
                this.drops.setMatrixAt(i, this.matrix);
            }
            this.drops.instanceMatrix.needsUpdate = true;
            this.updateMaterial(this.drops.material, lab);
        }
        if (lab.config.rendering.opacity === 0) {
            this.drops.visible = false;
            if (this.surface) {
                this.surface.visible = false;
            }
        }
        this.renderer.render(this.scene, this.camera);
        if (performance.now() - (this.hudTime ?? 0) > 250) {
            this.hudTime = performance.now();
            this.hud.textContent = `${lab.config.view.mode} · ${lab.particles.length} particles · ${Math.round(lab.fps || 0)} FPS`;
        }
    }

    pick(event, lab) {
        const rect = this.canvas.getBoundingClientRect();
        const pointer = new THREE.Vector2(
            (event.clientX - rect.left) / rect.width * 2 - 1,
            1 - (event.clientY - rect.top) / rect.height * 2
        );
        this.raycaster.setFromCamera(pointer, this.camera);
        const normal = lab.config.view.mode === '3D' ? this.camera.getWorldDirection(new THREE.Vector3()) : new THREE.Vector3(0, 0, 1);
        const plane = new THREE.Plane(normal, 0);
        const point = this.raycaster.ray.intersectPlane(plane, new THREE.Vector3()) || new THREE.Vector3();
        return {
            x: point.x,
            y: point.y,
            z: lab.config.view.mode === '3D' ? point.z : 0
        };
    }

    dispose() {
        this.clearGroup();
        this.lightingToken++;
        this.loadedMap?.dispose();
        this.environmentMap.dispose();
        this.renderer.dispose();
        this.hud.remove();
    }
}