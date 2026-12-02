import * as THREE from 'three';

// All dimensions describe the interior, not the outside of the glass.
export class Chamber {
    constructor(config, planar) {
        this.config = config;
        this.planar = planar;
        this.width = config.width;
        this.height = config.height;
        this.depth = config.type === 'square' ? config.width : config.depth;
        if (['cylinder', 'sphere', 'hemisphere', 'funnel', 'hourglass', 'polygon', 'torus'].includes(config.type)) {
            this.width = config.radius * 2;
            this.depth = this.width;
        }
        if (config.type === 'sphere') {
            this.height = this.width;
        }
        if (config.type === 'hemisphere') {
            this.height = config.radius;
        }
        if (config.type === 'torus') {
            this.height = config.radius * 0.6;
        }
    }

    radiusAt(y) {
        const c = this.config;
        const t = Math.max(0, Math.min(1, y / this.height + 0.5));
        if (c.type === 'funnel') {
            return c.radius * (c.neck + (1 - c.neck) * t);
        }
        if (c.type === 'hourglass') {
            return c.radius * (c.neck + (1 - c.neck) * Math.abs(2 * t - 1));
        }
        return c.radius;
    }

    // Negative values are inside. Composite fields are conservative approximations.
    distance(x, y, z) {
        const c = this.config;
        const r = c.radius;
        const radial = Math.hypot(x, z);
        const vertical = Math.abs(y) - this.height / 2;
        switch (c.type) {
            case 'none':
                return -100;
            case 'sphere':
                return Math.hypot(x, y, z) - r;
            case 'hemisphere':
                return Math.max(Math.hypot(x, y - this.height / 2, z) - r, vertical);
            case 'torus':
                return Math.hypot(radial - r * 0.7, y) - r * 0.3;
            case 'cylinder':
            case 'funnel':
            case 'hourglass':
                return Math.max(radial - this.radiusAt(y), vertical);
            case 'polygon': {
                let d = -Infinity;
                for (let i = 0; i < c.sides; i++) {
                    const a = (i + 0.5) * Math.PI * 2 / c.sides;
                    d = Math.max(d, x * Math.cos(a) + z * Math.sin(a) - r * Math.cos(Math.PI / c.sides));
                }
                return Math.max(d, vertical);
            }
            case 'communicating': {
                const w = this.width;
                const left = Math.max(Math.abs(x + w * 0.32) - w * 0.18, vertical, Math.abs(z) - this.depth / 2);
                const right = Math.max(Math.abs(x - w * 0.32) - w * 0.18, vertical, Math.abs(z) - this.depth / 2);
                const pipe = Math.max(Math.abs(x) - w * 0.32, Math.abs(y + this.height * 0.35) - this.height * 0.15, Math.abs(z) - this.depth * 0.25);
                return Math.min(left, right, pipe);
            }
            default:
                return Math.max(Math.abs(x) - this.width / 2, vertical, Math.abs(z) - this.depth / 2);
        }
    }

    constrain(p, margin) {
        if (this.planar) {
            p.z = 0;
        }
        if (this.config.type === 'square' || this.config.type === 'rectangle') {
            const x = Math.max(0, this.width / 2 - margin);
            const y = Math.max(0, this.height / 2 - margin);
            const z = Math.max(0, this.depth / 2 - margin);
            p.x = Math.max(-x, Math.min(x, p.x));
            p.y = Math.max(-y, Math.min(y, p.y));
            p.z = this.planar ? 0 : Math.max(-z, Math.min(z, p.z));
            return;
        }
        for (let i = 0; i < this.config.collisionIterations; i++) {
            const d = this.distance(p.x, p.y, p.z) + margin;
            if (d <= 0) {
                break;
            }
            const e = 0.001;
            const nx = this.distance(p.x + e, p.y, p.z) - this.distance(p.x - e, p.y, p.z);
            const ny = this.distance(p.x, p.y + e, p.z) - this.distance(p.x, p.y - e, p.z);
            const nz = this.planar ? 0 : this.distance(p.x, p.y, p.z + e) - this.distance(p.x, p.y, p.z - e);
            const length = Math.hypot(nx, ny, nz);
            if (length < 1e-9) {
                p.x += 0.01;
                continue;
            }
            p.x -= nx / length * d;
            p.y -= ny / length * d;
            p.z -= nz / length * d;
        }
        if (this.distance(p.x, p.y, p.z) > -margin + 0.0001) {
            // A valid interior fallback prevents escape at non-convex seams.
            if (this.distance(p.ox, p.oy, this.planar ? 0 : p.oz) <= -margin) {
                p.x = p.ox;
                p.y = p.oy;
                p.z = this.planar ? 0 : p.oz;
            } else {
                p.x = this.config.type === 'torus' ? this.config.radius * 0.7 : this.config.type === 'communicating' ? -this.width * 0.32 : 0;
                p.y = 0;
                p.z = 0;
            }
        }
    }

    build(group) {
        const c = this.config;
        if (!c.visible || c.type === 'none') {
            return;
        }
        const material = new THREE.MeshPhysicalMaterial({
            color: c.color,
            roughness: c.glassRoughness,
            metalness: c.metalness,
            ior: c.glassIOR,
            thickness: c.glassThickness,
            attenuationDistance: c.attenuationDistance,
            dispersion: c.renderMode === 'transmission' ? c.dispersion : 0,
            envMapIntensity: c.reflection,
            transmission: c.renderMode === 'transmission' ? c.transmission : 0,
            transparent: c.renderMode !== 'transmission',
            opacity: c.renderMode === 'transmission' ? 1 : c.opacity,
            depthWrite: false,
            side: c.renderMode === 'transmission' ? THREE.FrontSide : THREE.DoubleSide
        });
        const add = (geometry, x = 0, y = 0, z = 0) => {
            const mesh = new THREE.Mesh(geometry, material.clone());
            mesh.userData.chamberGlass = true;
            mesh.position.set(x, y, z);
            mesh.renderOrder = 10;
            group.add(mesh);
            if (c.edges) {
                const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 35), new THREE.LineBasicMaterial({
                    color: c.edgeColor,
                    transparent: true,
                    opacity: c.edgeOpacity,
                    depthWrite: false
                }));
                edges.position.copy(mesh.position);
                edges.renderOrder = 11;
                group.add(edges);
            }
        };
        const w = this.width;
        const h = this.height;
        const d = this.planar ? 0.6 : this.depth;
        const t = c.glassThickness;
        if (this.planar) {
            // Draw the actual planar cross-section, without a front glass panel.
            const points = [];
            const n = 160;
            const dx = w / n;
            const dy = h / n;
            for (let j = 0; j < n; j++) {
                for (let i = 0; i < n; i++) {
                    const x = -w / 2 + i * dx;
                    const y = -h / 2 + j * dy;
                    const a = this.distance(x, y, 0) <= 0;
                    if (a !== (this.distance(x + dx, y, 0) <= 0)) {
                        points.push(x + dx / 2, y, 0.4, x + dx / 2, y + dy, 0.4);
                    }
                    if (a !== (this.distance(x, y + dy, 0) <= 0)) {
                        points.push(x, y + dy / 2, 0.4, x + dx, y + dy / 2, 0.4);
                    }
                }
            }
            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
            group.add(new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: c.edgeColor })));
        } else if (['square', 'rectangle'].includes(c.type)) {
            add(new THREE.BoxGeometry(w + 2 * t, c.bottomThickness, d + 2 * t), 0, -h / 2 - c.bottomThickness / 2, 0);
            for (const sign of [-1, 1]) {
                add(new THREE.BoxGeometry(t, h, d + 2 * t), sign * (w + t) / 2);
                if (sign < 0 || c.frontWall) {
                    add(new THREE.BoxGeometry(w, h, t), 0, 0, sign * (d + t) / 2);
                }
            }
        } else if (c.type === 'sphere') {
            add(new THREE.SphereGeometry(c.radius + t / 2, c.segments, 32));
        } else if (c.type === 'torus') {
            const geometry = new THREE.TorusGeometry(c.radius * 0.7, c.radius * 0.3 + t / 2, 24, c.segments);
            geometry.rotateX(Math.PI / 2);
            add(geometry);
        } else if (c.type === 'communicating') {
            // Surface of the union, generated by the shared scalar-field renderer.
            // The separate outline is intentionally omitted to avoid internal walls.
        } else {
            const profile = [];
            for (let i = 0; i <= 40; i++) {
                const y = -h / 2 + h * i / 40;
                const radius = c.type === 'hemisphere' ? Math.sqrt(Math.max(0, c.radius ** 2 - (y - h / 2) ** 2)) : this.radiusAt(y);
                profile.push(new THREE.Vector2(radius + t / 2, y));
            }
            const geometry = new THREE.LatheGeometry(profile, c.type === 'polygon' ? c.sides : c.segments);
            if (c.type === 'polygon') {
                geometry.rotateY(Math.PI / 2);
            }
            add(geometry);
            if (c.type !== 'hemisphere') {
                add(new THREE.CylinderGeometry(this.radiusAt(-h / 2), this.radiusAt(-h / 2), c.bottomThickness, c.type === 'polygon' ? c.sides : c.segments), 0, -h / 2 - c.bottomThickness / 2);
            }
        }
        material.dispose();
    }
}