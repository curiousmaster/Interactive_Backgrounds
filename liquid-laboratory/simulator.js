import {
    defaults,
    materials,
    schema,
    get,
    set,
    resolveSettings
} from './environment.js';
const H = .42, R = .105, DT = 1 / 60;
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
            const k = this.key(Math.floor(p.x / H), Math.floor(p.y / H));
            if (!this.cells.has(k)) {
                this.cells.set(k, []);
            }
            this.cells.get(k).push(p);
        }
    }
    key(x, y) {
        return `${x},${y}`;
    }
    near(p) {
        const x = Math.floor(p.x / H), y = Math.floor(p.y / H), out = [];
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                const c = this.cells.get(this.key(x + i, y + j));
                if (c) {
                    out.push(...c);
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
        this.g = canvas.getContext('2d');
        if (!this.g) {
            throw Error('Canvas unavailable');
        }
        this.layer = document.createElement('canvas');
        this.lg = this.layer.getContext('2d', {
            willReadFrequently: true
        });
        this.grid = new SpatialGrid();
        this.config = structuredClone(defaults);
        this.saved = {};
        this.particles = [];
        this.obstacles = [];
        this.carry = {};
        this.time = 0;
        this.width = 16;
        this.height = 10;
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
        this.environment.initialize(this);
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
    setBounds(w, h) {
        this.width = w;
        this.height = h;
    }
    addObstacle(x, y, r) {
        this.obstacles.push({
            x,
            y,
            r
        });
    }
    addParticle({ x, y, vx = 0, vy = 0 }) {
        if (this.particles.length < this.config.simulation.maxParticles) {
            this.particles.push({
                x,
                y,
                vx,
                vy,
                ox: x,
                oy: y
            });
        }
    }
    addVolume(x, y, w, h) {
        for (let j = 0; j < h; j += R * 2) {
            for (let i = 0; i < w; i += R * 2) {
                this.addParticle({
                    x: x + i,
                    y: y + j
                });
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
        p.x = clamp(p.x, -this.width / 2 + R, this.width / 2 - R);
        p.y = clamp(p.y, -this.height / 2 + R, this.height / 2 - R);
        for (const o of this.obstacles) {
            let dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy), r = o.r + R;
            if (d < r) {
                if (d < 1e-8) {
                    dx = 1;
                    dy = 0;
                    d = 1;
                }
                p.x = o.x + dx / d * r;
                p.y = o.y + dy / d * r;
            }
        }
        p.x = clamp(p.x, -this.width / 2 + R, this.width / 2 - R);
        p.y = clamp(p.y, -this.height / 2 + R, this.height / 2 - R);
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
                    y: m.y + (Math.random() - .5) * .4
                };
            });
        }
        if (m && c.interaction.tool === 'remove') {
            this.particles = this.particles.filter(p => {
                return Math.hypot(p.x - m.x, p.y - m.y) > c.interaction.radius;
            });
        }
        const a = this.particles;
        for (const p of a) {
            p.ox = p.x;
            p.oy = p.y;
            p.vy -= c.physics.gravity * dt;
            if (m && c.interaction.tool === 'stir') {
                const d = Math.hypot(p.x - m.x, p.y - m.y), f = Math.max(0, 1 - d / c.interaction.radius) * c.interaction.strength;
                p.vx += m.vx * f * dt;
                p.vy += m.vy * f * dt;
            }
            p.x += p.vx * dt;
            p.y += p.vy * dt;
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
                    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
                    if (d > 1e-7 && d < H) {
                        const w = 1 - d / H;
                        density += w * w;
                        near += w * w * w;
                        ns.push({
                            q,
                            dx: dx / d,
                            dy: dy / d,
                            w
                        });
                    }
                }
                const pressure = clamp((density - 2.1) * .025, -c.physics.tension * .1, .08), pn = Math.min(.09, near * .035);
                let sx = 0, sy = 0;
                for (const n of ns) {
                    const f = (pressure * n.w + pn * n.w * n.w) * .5;
                    const dx = n.dx * f, dy = n.dy * f;
                    n.q.x += dx;
                    n.q.y += dy;
                    sx -= dx;
                    sy -= dy;
                }
                p.x += sx;
                p.y += sy;
            }
            for (const p of a) {
                this.collide(p);
            }
        }
        for (const p of a) {
            p.vx = clamp((p.x - p.ox) / dt, -18, 18) * .995;
            p.vy = clamp((p.y - p.oy) / dt, -18, 18) * .995;
        }
        this.grid.build(a);
        const velocities = a.map(p => {
            let x = 0, y = 0, w = 0;
            for (const q of this.grid.near(p)) {
                const k = Math.max(0, 1 - Math.hypot(q.x - p.x, q.y - p.y) / H);
                x += q.vx * k;
                y += q.vy * k;
                w += k;
            }
            return [
                p.vx + (x / Math.max(w, 1) - p.vx) * c.physics.viscosity,
                p.vy + (y / Math.max(w, 1) - p.vy) * c.physics.viscosity
            ];
        });
        a.forEach((p, i) => {
            [
                p.vx,
                p.vy
            ] = velocities[i];
        });
        if (m) {
            m.vx *= .85;
            m.vy *= .85;
        }
    }
    resize() {
        const d = Math.min(devicePixelRatio || 1, 2), w = Math.max(1, Math.round(this.canvas.clientWidth * d)), h = Math.max(1, Math.round(this.canvas.clientHeight * d));
        this.canvas.width = w;
        this.canvas.height = h;
        this.layer.width = Math.max(1, Math.round(w * .45));
        this.layer.height = Math.max(1, Math.round(h * .45));
        this.scale = Math.min(w / (this.width + 1), h / (this.height + 1));
    }
    screen(p) {
        return [
            this.canvas.width / 2 + p.x * this.scale,
            this.canvas.height / 2 - p.y * this.scale
        ];
    }
    render() {
        const g = this.g, w = this.canvas.width, h = this.canvas.height, c = this.config.rendering, s = this.scale;
        g.clearRect(0, 0, w, h);
        g.fillStyle = c.background;
        g.fillRect(0, 0, w, h);
        const [x, y] = this.screen({
            x: -this.width / 2,
            y: this.height / 2
        });
        g.strokeStyle = '#8095b788';
        g.lineWidth = 2;
        g.strokeRect(x, y, this.width * s, this.height * s);
        for (const o of this.obstacles) {
            const [x, y] = this.screen(o);
            g.beginPath();
            g.arc(x, y, o.r * s, 0, Math.PI * 2);
            const gr = g.createRadialGradient(x - o.r * s * .3, y - o.r * s * .4, 0, x, y, o.r * s);
            gr.addColorStop(0, '#8294af');
            gr.addColorStop(1, '#243047');
            g.fillStyle = gr;
            g.fill();
        }
        const color = this.config.material.color;
        if (c.surface) {
            const l = this.lg, lw = this.layer.width, lh = this.layer.height, ratio = lw / w;
            l.clearRect(0, 0, lw, lh);
            l.fillStyle = 'rgba(255,255,255,.55)';
            for (const p of this.particles) {
                const [x, y] = this.screen(p);
                l.beginPath();
                l.arc(x * ratio, y * lh / h, Math.max(1, s * ratio * .22), 0, Math.PI * 2);
                l.fill();
            }
            const img = l.getImageData(0, 0, lw, lh), b = img.data;
            const rgb = [
                1,
                3,
                5
            ].map(i => {
                return parseInt(color.slice(i, i + 2), 16);
            });
            for (let i = 0; i < b.length; i += 4) {
                const alpha = b[i + 3];
                if (alpha < 80) {
                    b[i + 3] = 0;
                    continue;
                }
                const above = i >= lw * 4 ? b[i - lw * 4 + 3] : 0;
                const shine = above < 80 ? 65 : 0;
                b[i] = Math.min(255, rgb[0] + shine);
                b[i + 1] = Math.min(255, rgb[1] + shine);
                b[i + 2] = Math.min(255, rgb[2] + shine);
                b[i + 3] = Math.min(255, (alpha - 60) * 2) * c.opacity;
            }
            l.putImageData(img, 0, 0);
            g.save();
            g.shadowColor = color;
            g.shadowBlur = c.glow * 12;
            g.drawImage(this.layer, 0, 0, w, h);
            g.restore();
        }
        else {
            g.save();
            g.globalAlpha = c.opacity;
            g.fillStyle = color;
            for (const p of this.particles) {
                const [x, y] = this.screen(p);
                g.beginPath();
                g.arc(x, y, R * s, 0, Math.PI * 2);
                g.fill();
            }
            g.restore();
        }
        g.fillStyle = '#aebed4';
        g.font = `${Math.max(12, 14 * (devicePixelRatio || 1))}px sans-serif`;
        g.fillText(`${this.particles.length} particles · ${Math.round(this.fps || 0)} FPS`, 12, h - 15);
    }
    bindPointer() {
        const c = this.canvas;
        const pos = e => {
            const r = c.getBoundingClientRect();
            return {
                x: ((e.clientX - r.left) * c.width / r.width - c.width / 2) / this.scale,
                y: -((e.clientY - r.top) * c.height / r.height - c.height / 2) / this.scale
            };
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
                    vy: clamp((p.y - m.y) * 20, -4, 4)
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
    }
}