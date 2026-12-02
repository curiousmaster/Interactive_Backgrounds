import * as THREE from 'three';
import { causticsVertex, causticsFragment } from '../shaders/caustics.js';

export class Caustics {
    constructor(view) {
        this.view = view;
        this.renderer = view.renderer;
        this.scene = new THREE.Scene();
        this.camera = new THREE.Camera();
        this.targets = [];
        this.last = -Infinity;
        this.uniforms = {
            state: { value: null },
            dimensions: { value: new THREE.Vector2() },
            texel: { value: new THREE.Vector2() },
            level: { value: 0 },
            bottom: { value: 0 },
            ior: { value: 1.333 },
            meniscus: { value: 0 },
            lightDirection: { value: new THREE.Vector3() },
            receiver: { value: 0 },
            sharpness: { value: 0.85 },
            attenuation: { value: 0.2 }
        };
        this.material = new THREE.ShaderMaterial({
            vertexShader: causticsVertex,
            fragmentShader: causticsFragment,
            uniforms: this.uniforms,
            side: THREE.DoubleSide,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthTest: false,
            depthWrite: false,
            toneMapped: false
        });
        this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 128, 128), this.material);
        this.mesh.frustumCulled = false;
        this.scene.add(this.mesh);
        this.fallback = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
        this.fallback.needsUpdate = true;
    }

    resize(size, count) {
        if (this.size === size && this.targets.length === count) {
            return;
        }
        for (const target of this.targets) {
            target.dispose();
        }
        this.size = size;
        this.targets = [];
        for (let i = 0; i < count; i++) {
            this.targets.push(new THREE.WebGLRenderTarget(size, size, {
                type: THREE.HalfFloatType,
                minFilter: THREE.LinearFilter,
                magFilter: THREE.LinearFilter,
                depthBuffer: false,
                stencilBuffer: false
            }));
        }
        this.last = -Infinity;
    }

    update(lab, level, meniscus) {
        const c = lab.config;
        const options = c.lighting.caustics;
        const opaque = c.rendering.metalness >= 0.99 || c.rendering.opacity >= 0.999;
        const materialFactor = options.materialAdaptation
            ? Math.max(0, c.rendering.transmission * (1 - c.rendering.opacity)) : 1;
        this.strength = options.enabled && !opaque && c.lighting.key > 0
            ? Math.min(1, options.intensity * c.pool.caustics * materialFactor * c.lighting.key / 2.2) : 0;
        if (!this.strength || (!options.bottom && !options.walls)) {
            return;
        }
        const size = Number(options.resolution);
        this.resize(size, options.walls ? 5 : 1);
        const now = performance.now();
        const rate = options.adaptive && lab.fps > 0 && lab.fps < 35
            ? Math.min(15, options.rate) : options.rate;
        if (now - this.last < 1000 / rate) {
            return;
        }
        this.last = now;
        const u = this.uniforms;
        u.state.value = lab.pool.read.texture;
        u.dimensions.value.set(lab.width, lab.depth);
        u.texel.value.set(1 / lab.pool.size, 1 / lab.pool.size);
        u.level.value = level;
        u.bottom.value = -lab.height / 2;
        u.ior.value = c.rendering.ior;
        u.meniscus.value = meniscus;
        u.sharpness.value = options.sharpness;
        u.attenuation.value = options.attenuation;
        u.lightDirection.value.copy(this.view.directLights[0].position).normalize();
        const renderer = this.renderer;
        const previous = renderer.getRenderTarget();
        const color = renderer.getClearColor(new THREE.Color());
        const alpha = renderer.getClearAlpha();
        try {
            renderer.setClearColor(0, 0);
            for (let i = 0; i < this.targets.length; i++) {
                u.receiver.value = i;
                renderer.setRenderTarget(this.targets[i]);
                renderer.clear();
                renderer.render(this.scene, this.camera);
            }
        } finally {
            renderer.setRenderTarget(previous);
            renderer.setClearColor(color, alpha);
        }
    }

    texture(index = 0) {
        return this.targets[index]?.texture ?? this.fallback;
    }

    dispose() {
        for (const target of this.targets) {
            target.dispose();
        }
        this.fallback.dispose();
        this.mesh.geometry.dispose();
        this.material.dispose();
    }
}