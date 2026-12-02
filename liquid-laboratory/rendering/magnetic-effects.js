import * as THREE from 'three';

export class MagneticEffects {
    constructor(view, lab) {
        this.view = view;
        this.group = new THREE.Group();
        view.group.add(this.group);
        this.magnets = [];
        this.lines = [];
        for (let i = 0; i < 8; i++) {
            const magnet = new THREE.Mesh(
                new THREE.CylinderGeometry(0.24, 0.24, 0.25, 32),
                new THREE.MeshStandardMaterial({ color: 0x52667c, metalness: 0.8, roughness: 0.25 })
            );
            this.group.add(magnet);
            this.magnets.push(magnet);
            const positions = new Float32Array(6 * 32 * 2 * 3);
            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({
                color: 0x65baff, transparent: true, opacity: 0.35, depthWrite: false
            }));
            lines.frustumCulled = false;
            this.group.add(lines);
            this.lines.push(lines);
        }
        this.receiver = new THREE.Group();
        this.group.add(this.receiver);
        for (let i = 0; i < 4; i++) {
            const material = new THREE.ShaderMaterial({
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
                uniforms: {
                    state: { value: null },
                    strength: { value: 0 },
                    sideIndex: { value: i },
                    tint: { value: new THREE.Color() }
                },
                vertexShader: `varying vec2 coord;
                    void main() {
                        coord = uv;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    }`,
                fragmentShader: `varying vec2 coord;
                    uniform sampler2D state;
                    uniform float strength;
                    uniform float sideIndex;
                    uniform vec3 tint;
                    void main() {
                        vec2 p = sideIndex < 2.0 ? vec2(coord.x, coord.y) : coord.yx;
                        if (mod(sideIndex, 2.0) > 0.5) { p.y = 1.0 - p.y; }
                        float h = texture2D(state, p).r;
                        float a = texture2D(state, p + vec2(0.008, 0.0)).r;
                        float b = texture2D(state, p - vec2(0.008, 0.0)).r;
                        float focus = clamp(abs(a + b - 2.0 * h) * 12.0, 0.0, 1.0);
                        gl_FragColor = vec4(tint * focus * strength, focus * 0.4);
                    }`
            });
            const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
            wall.renderOrder = 9;
            this.receiver.add(wall);
        }
    }

    update(lab, level) {
        const m = lab.config.magnetic;
        const u = lab.pool.material.uniforms;
        const count = u.poleCount.value;
        for (let i = 0; i < 8; i++) {
            const pole = u.poles.value[i];
            const magnet = this.magnets[i];
            const lines = this.lines[i];
            magnet.visible = m.showMagnets && i < count;
            lines.visible = m.fieldLines && i < count;
            const y = level + m.magnetElevation;
            magnet.position.set(pole.x, y, pole.y);
            if (!lines.visible) {
                continue;
            }
            const positions = lines.geometry.attributes.position;
            let index = 0;
            for (let ring = 0; ring < 6; ring++) {
                const angle = ring * Math.PI / 3;
                for (let segment = 0; segment < 32; segment++) {
                    for (let end = 0; end < 2; end++) {
                        const t = (segment + end) / 32 * Math.PI * 2;
                        const radius = Math.sin(t) * m.radius * 0.55;
                        positions.setXYZ(index++, pole.x + Math.cos(angle) * radius,
                            y + Math.cos(t) * m.radius * 0.8, pole.y + Math.sin(angle) * radius);
                    }
                }
            }
            positions.needsUpdate = true;
        }
        const height = Math.max(0.01, lab.height / 2 - level);
        this.receiver.visible = m.reflectiveCaustics > 0 && lab.config.chamber.visible;
        for (let i = 0; i < 4; i++) {
            const wall = this.receiver.children[i];
            const alongX = i < 2;
            const sign = i % 2 === 0 ? -1 : 1;
            wall.scale.set(alongX ? lab.width : lab.depth, height, 1);
            wall.position.set(alongX ? 0 : sign * (lab.width / 2 - 0.005),
                level + height / 2, alongX ? sign * (lab.depth / 2 - 0.005) : 0);
            wall.rotation.y = alongX ? 0 : Math.PI / 2;
            wall.material.uniforms.state.value = lab.pool.read.texture;
            wall.material.uniforms.strength.value = m.reflectiveCaustics * lab.config.lighting.key;
            wall.material.uniforms.tint.value.copy(this.view.directLights[0].color);
        }
    }

    dispose() {
        this.group.traverse(object => {
            object.geometry?.dispose();
            object.material?.dispose();
        });
        this.view.group.remove(this.group);
    }
}