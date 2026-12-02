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
    }
    build(ps) {
        this.cells.clear();
        for (const p of ps) {
            const k = this.key(Math.floor(p.x / H), Math.floor(p.y / H), Math.floor(p.z / H));
            if (!this.cells.has(k)) {
                this.cells.set(k, []);
            }
            this.cells.get(k).push(p);
        }
    }
    key(x, y, z) {
        return `${x},${y},${z}`;
    }
    near(p) {
        const x = Math.floor(p.x / H);
        const y = Math.floor(p.y / H);
        const z = Math.floor(p.z / H);
        const out = [];
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                for (let k = -1; k <= 1; k++) {
                    const cell = this.cells.get(this.key(x + i, y + j, z + k));
                    if (cell) {
                        out.push(...cell);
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
        this.reset();
        this.dispatchEvent(new Event('environment'));
    }
    visibleSchema() {
        return schema.filter(s => {
            return !s.capability || this.environment.capabilities.includes(s.capability);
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
        for (const s of this.visibleSchema()) {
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
        if (this.config.view.mode === '3D') {
            p.z = clamp(p.z, -this.depth / 2 + R, this.depth / 2 - R);
        }
        else {
            p.z = 0;
        }
        p.x = clamp(p.x, -this.width / 2 + R, this.width / 2 - R);
        p.y = clamp(p.y, -this.height / 2 + R, this.height / 2 - R);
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
        p.x = clamp(p.x, -this.width / 2 + R, this.width / 2 - R);
        p.y = clamp(p.y, -this.height / 2 + R, this.height / 2 - R);
        if (this.config.view.mode === '3D') {
            p.z = clamp(p.z, -this.depth / 2 + R, this.depth / 2 - R);
        }
        else {
            p.z = 0;
        }
    }
    step(dt) {
        const c = this.config;
        this.time += dt;
        this.environment.update?.(this, dt);
        const ps = this.particles;
        if (ps.length > c.simulation.maxParticles) {
            ps.splice(c.simulation.maxParticles);
        }
        const m = this.pointer;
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
        for (const p of a) {
            p.ox = p.x;
            p.oy = p.y;
            p.oz = p.z;
            p.vy -= c.physics.gravity * dt;
            if (m && c.interaction.tool === 'stir') {
                const d = Math.hypot(p.x - m.x, p.y - m.y, p.z - m.z), f = Math.max(0, 1 - d / c.interaction.radius) * c.interaction.strength;
                p.vx += m.vx * f * dt;
                p.vy += m.vy * f * dt;
                p.vz += m.vz * f * dt;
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
        const c = this.canvas;
        const pos = e => {
            return this.graphics.pick(e, this);
        };
        this.handlers = {
            pointerdown: e => {
                if (this.pointer) {
                    return;
                }
                c.setPointerCapture(e.pointerId);
                this.pointer = {
                    ...pos(e),
                    vx: 0,
                    vy: 0,
                    vz: 0,
                    id: e.pointerId
                };
            },
            pointermove: e => {
                if (this.pointer?.id !== e.pointerId) {
                    return;
                }
                const p = pos(e), m = this.pointer;
                this.pointer = {
                    ...p,
                    id: m.id,
                    vx: clamp((p.x - m.x) * 20, -4, 4),
                    vy: clamp((p.y - m.y) * 20, -4, 4),
                    vz: clamp((p.z - m.z) * 20, -4, 4)
                };
            },
            pointerup: e => {
                if (this.pointer?.id === e.pointerId) {
                    this.pointer = null;
                }
            }
        };
        this.handlers.pointercancel = this.handlers.pointerup;
        this.handlers.lostpointercapture = this.handlers.pointerup;
        for (const [k, v] of Object.entries(this.handlers)) {
            c.addEventListener(k, v);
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
                while (this.acc >= DT && n++ < 4) {
                    this.step(DT);
                    this.acc -= DT;
                }
                if (n >= 4) {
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
        this.perspective = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
        this.orthographic = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
        this.camera = this.perspective;
        this.scene.add(new THREE.HemisphereLight(0xdcecff, 0x38435b, 2));
        for (const [x, y, z, intensity] of [[-8, 12, 10, 4], [8, 4, -10, 3]]) {
            const light = new THREE.DirectionalLight(0xffffff, intensity);
            light.position.set(x, y, z);
            this.scene.add(light);
        }
        this.group = new THREE.Group();
        this.scene.add(this.group);
        this.matrix = new THREE.Matrix4();
        this.raycaster = new THREE.Raycaster();
        this.angle = Math.PI / 4;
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
        const glass = new THREE.MeshPhysicalMaterial({
            color: 0xf1fffc,
            metalness: 0,
            roughness: lab.config.chamber.glassRoughness,
            transmission: 1,
            thickness,
            ior: lab.config.chamber.glassIOR,
            envMapIntensity: 1,
            side: THREE.FrontSide
        });
        const addPanel = (w, h, d, x, y, z) => {
            const panel = new THREE.Mesh(
                new THREE.BoxGeometry(w, h, d),
                glass.clone()
            );
            panel.position.set(x, y, z);
            this.group.add(panel);
        };
        addPanel(width + 2 * thickness, thickness, depth + 2 * thickness,
            0, -height / 2 - thickness / 2, 0);
        for (const sign of [-1, 1]) {
            addPanel(thickness, height, depth + 2 * thickness,
                sign * (width + thickness) / 2, 0, 0);
            addPanel(width, height, thickness,
                0, 0, sign * (depth + thickness) / 2);
        }
        glass.dispose();
        this.clipPlanes = [
            new THREE.Plane(new THREE.Vector3(1, 0, 0), width / 2),
            new THREE.Plane(new THREE.Vector3(-1, 0, 0), width / 2),
            new THREE.Plane(new THREE.Vector3(0, 1, 0), height / 2),
            new THREE.Plane(new THREE.Vector3(0, -1, 0), height / 2),
            new THREE.Plane(new THREE.Vector3(0, 0, 1), depth / 2),
            new THREE.Plane(new THREE.Vector3(0, 0, -1), depth / 2)
        ];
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
        this.angle = Math.PI / 4;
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
        if (threeD && view.orbit && !lab.pointer) {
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
        this.camera.lookAt(0, 0, 0);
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
        material.opacity = config.rendering.opacity;
        material.transmission = config.rendering.transmission * (1 - material.metalness);
        material.ior = config.rendering.ior;
        material.thickness = 0.35;
        material.opacity = material.transmission > 0 ? 1 : config.rendering.opacity;
        material.transparent = material.opacity < 1;
        material.clippingPlanes = this.clipPlanes;
    }

    updateSurface(lab) {
        const resolution = Math.round(lab.config.rendering.resolution);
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
        }
        const size = Math.max(lab.width, lab.height, lab.depth) + 2;
        this.surface.scale.setScalar(size / 2);
        this.surface.reset();
        const strength = 80 * Math.pow(0.85 / size, 2);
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
        for (let z = 0; z < resolution; z++) {
            for (let y = 0; y < resolution; y++) {
                for (let x = 0; x < resolution; x++) {
                    const wx = (x / resolution - 0.5) * size;
                    const wy = (y / resolution - 0.5) * size;
                    const wz = (z / resolution - 0.5) * size;
                    if (Math.abs(wx) > lab.width / 2 ||
                        Math.abs(wy) > lab.height / 2 ||
                        Math.abs(wz) > (lab.config.view.mode === '3D' ? lab.depth / 2 : 0.3)) {
                        field[x + y * resolution + z * resolution * resolution] = 0;
                    }
                }
            }
        }
        this.surface.update();
        this.updateMaterial(this.surface.material, lab);
        this.surface.visible = true;
    }

    render(lab) {
        this.updateCamera(lab);
        const background = lab.config.rendering.background;
        const alpha = background === 'transparent' ? 0 : background.length === 9 ? parseInt(background.slice(7), 16) / 255 : 1;
        this.renderer.setClearColor(background === 'transparent' ? 0 : background.slice(0, 7), alpha);
        this.drops.visible = !lab.config.rendering.surface;
        if (lab.config.rendering.surface) {
            this.updateSurface(lab);
        }
        else if (this.surface) {
            this.surface.visible = false;
        }
        {
            this.drops.count = Math.min(lab.particles.length, 3000);
            for (let i = 0; i < this.drops.count; i++) {
                const particle = lab.particles[i];
                this.matrix.makeTranslation(particle.x, particle.y, particle.z);
                this.drops.setMatrixAt(i, this.matrix);
            }
            this.drops.instanceMatrix.needsUpdate = true;
            this.updateMaterial(this.drops.material, lab);
        }
        this.renderer.render(this.scene, this.camera);
        this.hud.textContent = `${lab.config.view.mode} · ${lab.particles.length} particles · ${Math.round(lab.fps || 0)} FPS`;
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
        this.environmentMap.dispose();
        this.renderer.dispose();
        this.hud.remove();
    }
}