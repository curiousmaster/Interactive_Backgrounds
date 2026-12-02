import * as THREE from 'three';
import { fullscreenVertex, waveFragment } from '../shaders/heightfield.js';

export class Heightfield {
    constructor(renderer, resolution, fragment = waveFragment) {
        this.renderer = renderer;
        this.size = Number(resolution);
        if (!renderer.extensions.has('EXT_color_buffer_float')) {
            throw new Error('Water Pool requires floating-point WebGL2 render targets.');
        }
        const options = {
            type: THREE.HalfFloatType,
            minFilter: THREE.NearestFilter,
            magFilter: THREE.NearestFilter,
            depthBuffer: false,
            stencilBuffer: false
        };
        this.read = new THREE.WebGLRenderTarget(this.size, this.size, options);
        this.write = this.read.clone();
        this.scene = new THREE.Scene();
        this.camera = new THREE.Camera();
        this.material = new THREE.ShaderMaterial({
            vertexShader: fullscreenVertex,
            fragmentShader: fragment,
            depthTest: false,
            depthWrite: false,
            uniforms: {
                state: { value: null },
                texel: { value: new THREE.Vector2(1 / this.size, 1 / this.size) },
                coefficient: { value: new THREE.Vector2() },
                center: { value: new THREE.Vector2() },
                radius: { value: new THREE.Vector2(0.1, 0.1) },
                impulse: { value: 0 },
                damping: { value: 0.995 },
                limitHeight: { value: 0.3 },
                generator: { value: 0 },
                time: { value: 0 }
            }
        });
        this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
        this.quad.frustumCulled = false;
        this.scene.add(this.quad);
        const previous = renderer.getRenderTarget();
        const color = renderer.getClearColor(new THREE.Color());
        const alpha = renderer.getClearAlpha();
        renderer.setClearColor(0, 0);
        for (const target of [this.read, this.write]) {
            renderer.setRenderTarget(target);
            renderer.clear();
        }
        renderer.setRenderTarget(previous);
        renderer.setClearColor(color, alpha);
    }

    step(lab, dt) {
        const c = lab.config;
        const u = this.material.uniforms;
        const dx = lab.width / this.size;
        const dz = lab.depth / this.size;
        const speed = c.pool.waveSpeed;
        const count = Math.max(1, Math.ceil(dt * speed * Math.hypot(1 / dx, 1 / dz) / 0.85));
        const substep = dt / count;
        u.coefficient.value.set((speed * substep / dx) ** 2, (speed * substep / dz) ** 2);
        u.damping.value = Math.pow(c.pool.damping, substep * 60);
        u.limitHeight.value = Math.min(lab.height * c.pool.fill, lab.height * (1 - c.pool.fill)) * 0.8;
        u.generator.value = c.pool.waves * 0.001 / count;
        u.impulse.value = 0;
        const pointer = c.interaction.enabled ? lab.pointer : null;
        if (pointer && Math.abs(pointer.x) < lab.width / 2 && Math.abs(pointer.z) < lab.depth / 2) {
            u.center.value.set(pointer.x / lab.width + 0.5, pointer.z / lab.depth + 0.5);
            u.radius.value.set(c.interaction.radius / lab.width, c.interaction.radius / lab.depth);
            const motion = Math.min(1, Math.hypot(pointer.vx, pointer.vz) / 5 + 0.1);
            u.impulse.value = c.interaction.strength * 0.0007 * motion * (c.interaction.tool === 'attract' ? -1 : 1);
        }
        else if (Math.random() < c.pool.rain * dt) {
            u.center.value.set(Math.random() * 0.8 + 0.1, Math.random() * 0.8 + 0.1);
            u.radius.value.set(0.035, 0.035);
            u.impulse.value = 0.018;
        }
        const previous = this.renderer.getRenderTarget();
        for (let i = 0; i < count; i++) {
            u.time.value = lab.time + i * substep;
            u.state.value = this.read.texture;
            this.renderer.setRenderTarget(this.write);
            this.renderer.render(this.scene, this.camera);
            [this.read, this.write] = [this.write, this.read];
            u.impulse.value = 0;
        }
        this.renderer.setRenderTarget(previous);
    }

    dispose() {
        this.read.dispose();
        this.write.dispose();
        this.material.dispose();
        this.quad.geometry.dispose();
    }
}