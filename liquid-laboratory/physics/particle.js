import * as THREE from "three";

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

const H = 0.42;
const R = 0.105;

export class SpatialGrid {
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

export function stepParticles(dt) {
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

