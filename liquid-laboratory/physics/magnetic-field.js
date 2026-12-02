import * as THREE from 'three';
import { Heightfield } from './heightfield.js';
import { magneticFragment } from '../shaders/magnetic-field.js';

export class MagneticField extends Heightfield {
    constructor(renderer, resolution) {
        super(renderer, resolution, magneticFragment);
        Object.assign(this.material.uniforms, {
            dimensions: { value: new THREE.Vector2() },
            poles: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) },
            poleCount: { value: 0 },
            fieldRadius: { value: 1 },
            spacing: { value: 0.5 },
            threshold: { value: 0.2 },
            sharpness: { value: 2 },
            response: { value: 8 },
            smoothing: { value: 0.1 },
            stepTime: { value: 0 },
            pointerField: { value: new THREE.Vector3() },
            pointerRadius: { value: 1 },
            bounds: { value: new THREE.Vector2() },
            organic: { value: 0 },
            conserveVolume: { value: true },
            elevation: { value: 0 }
        });
    }

    step(lab, dt) {
        const c = lab.config;
        const m = c.magnetic;
        const u = this.material.uniforms;
        const time = lab.time;
        const count = m.enabled ? (m.pattern === 'single' ? 1 : Math.round(m.count)) : 0;
        const extent = Math.min(lab.width, lab.depth) * 0.27;
        u.poleCount.value = count;
        for (let i = 0; i < count; i++) {
            const phase = i * Math.PI * 2 / count;
            const angle = phase + time * m.speed;
            let x = 0;
            let z = 0;
            if (m.pattern === 'orbit' || m.pattern === 'ring') {
                const radius = extent * (m.pattern === 'orbit' ? 0.75 + 0.22 * Math.sin(time * m.speed + phase) : 1);
                x = Math.cos(angle) * radius;
                z = Math.sin(angle) * radius;
            }
            else if (m.pattern === 'grid') {
                x = (i % 3 - 1) * extent * 0.85;
                z = (Math.floor(i / 3) - 1) * extent * 0.85;
            }
            let envelope = 1;
            if (m.choreography === 'pulse') {
                envelope = 0.5 + 0.5 * Math.sin(time * 1.5);
            } else if (m.choreography === 'sweep') {
                x = extent * Math.sin(time * 0.6 + phase);
                z = extent * Math.cos(phase);
            } else if (m.choreography === 'sequence') {
                envelope = Math.pow(0.5 + 0.5 * Math.cos(time - phase), 3);
            }
            const strength = m.strength * envelope * (1 + m.pulse * Math.sin(time * 2 + phase));
            u.poles.value[i].set(x, z, strength);
        }
        u.dimensions.value.set(lab.width, lab.depth);
        u.fieldRadius.value = m.radius;
        u.spacing.value = m.spacing;
        u.threshold.value = m.threshold;
        u.sharpness.value = m.sharpness;
        u.response.value = m.response;
        u.smoothing.value = m.smoothing;
        u.organic.value = m.organic;
        u.conserveVolume.value = m.conserveVolume;
        u.elevation.value = m.magnetElevation;
        u.time.value = time;
        u.bounds.value.set(-lab.height * c.pool.fill * 0.8, lab.height * (1 - c.pool.fill) * 0.85);
        const p = c.interaction.enabled ? lab.pointer : null;
        u.pointerField.value.set(0, 0, 0);
        if (p && Math.abs(p.x) < lab.width / 2 && Math.abs(p.z) < lab.depth / 2) {
            const sign = c.interaction.tool === 'repel' ? -1 : 1;
            u.pointerField.value.set(p.x, p.z, sign * c.interaction.strength / 10);
        }
        u.pointerRadius.value = c.interaction.radius;
        const previous = this.renderer.getRenderTarget();
        const steps = 2;
        u.stepTime.value = dt / steps;
        for (let i = 0; i < steps; i++) {
            u.state.value = this.read.texture;
            this.renderer.setRenderTarget(this.write);
            this.renderer.render(this.scene, this.camera);
            [this.read, this.write] = [this.write, this.read];
        }
        this.renderer.setRenderTarget(previous);
    }
}