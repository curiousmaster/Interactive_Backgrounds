import * as THREE from 'three';
import { waterVertex, waterFragment } from '../shaders/water.js';

export class PoolRenderer {
    constructor(view, lab) {
        this.view = view;
        const geometry = new THREE.PlaneGeometry(lab.width, lab.depth, 128, 128);
        geometry.rotateX(-Math.PI / 2);
        const uv = geometry.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
            uv.setY(i, 1 - uv.getY(i));
        }
        this.material = new THREE.ShaderMaterial({
            vertexShader: waterVertex,
            fragmentShader: waterFragment,
            side: THREE.DoubleSide,
            uniforms: {
                state: { value: lab.pool.read.texture },
                environmentMap: { value: null },
                texel: { value: new THREE.Vector2(1 / lab.pool.size, 1 / lab.pool.size) },
                dimensions: { value: new THREE.Vector2(lab.width, lab.depth) },
                bottom: { value: -lab.height / 2 },
                ior: { value: 1.333 },
                opacity: { value: 0.04 },
                transmission: { value: 1 },
                reflection: { value: 1 },
                metalness: { value: 0 },
                intensity: { value: 1 },
                rotation: { value: 0 },
                caustics: { value: 1 },
                absorption: { value: 8 },
                tint: { value: new THREE.Color() },
                backgroundColor: { value: new THREE.Color(0x0b101b) }
            }
        });
        this.mesh = new THREE.Mesh(geometry, this.material);
        this.mesh.frustumCulled = false;
        view.group.add(this.mesh);
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(lab.width, lab.depth),
            new THREE.ShaderMaterial({
                vertexShader: `
                    varying vec3 world;
                    void main() {
                        world = (modelMatrix * vec4(position, 1.0)).xyz;
                        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
                    }
                `,
                fragmentShader: `
                    varying vec3 world;
                    void main() {
                        vec2 tile = abs(fract(world.xz * 0.75) - 0.5);
                        float grout = smoothstep(0.46, 0.49, max(tile.x, tile.y));
                        gl_FragColor = vec4(mix(vec3(0.24, 0.30, 0.32), vec3(0.09), grout), 1.0);
                        #include <tonemapping_fragment>
                        #include <colorspace_fragment>
                    }
                `
            })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -lab.height / 2 + 0.005;
        view.group.add(floor);
        this.floor = floor;
        this.sides = new THREE.Mesh(
            new THREE.CylinderGeometry(
                1, 1, 1, 4, 1, true, Math.PI / 4
            ),
            new THREE.MeshPhysicalMaterial({
                color: 0xc6e8ed,
                transparent: true,
                opacity: 0.08,
                depthWrite: false,
                roughness: 0.08
            })
        );
        this.sides.scale.x = lab.width / Math.sqrt(2);
        this.sides.scale.z = lab.depth / Math.sqrt(2);
        this.sides.renderOrder = 5;
        view.group.add(this.sides);
    }

    level(lab) {
        return lab.height * (lab.config.pool.fill - 0.5);
    }

    render(lab) {
        const c = lab.config;
        const u = this.material.uniforms;
        const map = this.view.scene.environment || this.view.environmentMap.texture;
        const height = map.image.height;
        const maxMip = Math.log2(height / 4);
        if (this.mapHeight !== height) {
            this.mapHeight = height;
            this.material.defines = {
                ENVMAP_TYPE_CUBE_UV: '',
                CUBEUV_TEXEL_WIDTH: 1 / (3 * Math.max(2 ** maxMip, 112)),
                CUBEUV_TEXEL_HEIGHT: 1 / height,
                CUBEUV_MAX_MIP: maxMip.toFixed(1)
            };
            this.material.needsUpdate = true;
        }
        u.environmentMap.value = map;
        u.state.value = lab.pool.read.texture;
        u.ior.value = c.rendering.ior;
        u.opacity.value = c.rendering.opacity;
        u.transmission.value = c.rendering.transmission;
        u.reflection.value = c.rendering.reflection;
        u.metalness.value = c.rendering.metalness;
        u.intensity.value = c.lighting.enabled ? c.lighting.intensity : 0;
        u.rotation.value = THREE.MathUtils.degToRad(c.lighting.rotation);
        u.caustics.value = c.pool.caustics;
        u.absorption.value = c.rendering.absorptionDistance;
        u.tint.value.set(c.material.color);
        if (this.view.scene.background?.isColor) {
            u.backgroundColor.value.copy(this.view.scene.background);
        }
        this.mesh.position.y = this.level(lab);
        const depth = lab.height * c.pool.fill;
        this.sides.scale.y = depth;
        this.sides.position.y = -lab.height / 2 + depth / 2;
        this.sides.material.color.set(c.material.color);
        this.sides.material.opacity = Math.min(0.95, 0.04 + c.rendering.opacity * 0.6);
    }

    dispose() {
        this.view.group.remove(this.mesh);
        this.mesh.geometry.dispose();
        this.material.dispose();
        for (const mesh of [this.floor, this.sides]) {
            this.view.group.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
        }
    }
}
