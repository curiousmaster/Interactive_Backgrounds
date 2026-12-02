import * as THREE from 'three';
import { MagneticEffects } from './magnetic-effects.js';
import { Caustics } from './caustics.js';
import { causticsSampling } from '../shaders/caustics.js';
import { waterVertex, waterFragment } from '../shaders/water.js';

export class PoolRenderer {
    constructor(view, lab) {
        this.view = view;
        this.caustics = new Caustics(view);
        this.magneticEffects = lab.environment.id === 'ferrofluid' ? new MagneticEffects(view, lab) : null;
        const segments = lab.environment.id === 'ferrofluid' ? Math.min(lab.pool.size, 384) : 128;
        const geometry = new THREE.PlaneGeometry(lab.width, lab.depth, segments, segments);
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
                opaqueDielectric: { value: false },
                magneticShadow: { value: 0 },
                magneticAO: { value: 0 },
                keyDirection: { value: new THREE.Vector3(0, 1, 0) },
                keyIntensity: { value: 0 },
                intensity: { value: 1 },
                rotation: { value: 0 },
                causticMap: { value: this.caustics.fallback },
                causticStrength: { value: 0 },
                causticContrast: { value: 1.2 },
                causticSoftness: { value: 0.15 },
                causticTexel: { value: 1 / 512 },
                wallMap1: { value: this.caustics.fallback },
                wallMap2: { value: this.caustics.fallback },
                wallMap3: { value: this.caustics.fallback },
                wallMap4: { value: this.caustics.fallback },
                wallStrength: { value: 0 },
                waterLevel: { value: 0 },
                absorption: { value: 8 },
                roughness: { value: 0.025 },
                meniscus: { value: 0.025 },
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
                uniforms: {
                    causticMap: this.material.uniforms.causticMap,
                    causticStrength: this.material.uniforms.causticStrength,
                    causticContrast: this.material.uniforms.causticContrast,
                    causticSoftness: this.material.uniforms.causticSoftness,
                    causticTexel: this.material.uniforms.causticTexel,
                    dimensions: this.material.uniforms.dimensions
                },
                vertexShader: `
                    varying vec3 world;
                    void main() {
                        world = (modelMatrix * vec4(position, 1.0)).xyz;
                        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
                    }
                `,
                fragmentShader: `
                    varying vec3 world;
                    uniform vec2 dimensions;
                    ${causticsSampling}
                    void main() {
                        vec2 tile = abs(fract(world.xz * 0.75) - 0.5);
                        float grout = smoothstep(0.46, 0.49, max(tile.x, tile.y));
                        gl_FragColor = vec4(mix(vec3(0.24, 0.30, 0.32), vec3(0.09), grout) * causticLight(world.xz / dimensions + 0.5), 1.0);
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
        // Four subdivided walls share the exact surface UV coordinates.
        this.sides = new THREE.Group();
        this.sideMaterial = new THREE.MeshPhysicalMaterial({
            side: THREE.DoubleSide,
            roughness: 0.06,
            transparent: true,
            depthWrite: false
        });
        const uniforms = this.material.uniforms;
        this.sideMaterial.onBeforeCompile = (shader) => {
            shader.uniforms.poolState = uniforms.state;
            shader.uniforms.poolDimensions = uniforms.dimensions;
            shader.uniforms.poolMeniscus = uniforms.meniscus;
            shader.vertexShader = `
                uniform sampler2D poolState;
                uniform vec2 poolDimensions;
                uniform float poolMeniscus;
                attribute vec2 poolUV;
                attribute float topWeight;
            ` + shader.vertexShader;
            shader.vertexShader = shader.vertexShader.replace(
                '#include <begin_vertex>',
                `#include <begin_vertex>
                vec2 edge = min(poolUV, 1.0 - poolUV) * poolDimensions;
                float rim = poolMeniscus * exp(-min(edge.x, edge.y) * 12.0);
                transformed.y += topWeight * (texture2D(poolState, poolUV).r + rim);`
            );
        };
        const corners = [[0, 0], [1, 0], [1, 1], [0, 1]];
        for (let side = 0; side < 4; side++) {
            const start = corners[side];
            const end = corners[(side + 1) % 4];
            const positions = [];
            const coordinates = [];
            const weights = [];
            const indices = [];
            for (let i = 0; i <= segments; i++) {
                const t = i / segments;
                const x = THREE.MathUtils.lerp(start[0], end[0], t);
                const z = THREE.MathUtils.lerp(start[1], end[1], t);
                for (let row = 0; row < 2; row++) {
                    positions.push((x - 0.5) * lab.width, row, (z - 0.5) * lab.depth);
                    coordinates.push(x, z);
                    weights.push(row);
                }
                if (i < segments) {
                    const j = i * 2;
                    indices.push(j, j + 1, j + 2, j + 1, j + 3, j + 2);
                }
            }
            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
            geometry.setAttribute('poolUV', new THREE.Float32BufferAttribute(coordinates, 2));
            geometry.setAttribute('topWeight', new THREE.Float32BufferAttribute(weights, 1));
            geometry.setIndex(indices);
            geometry.computeVertexNormals();
            const wall = new THREE.Mesh(geometry, this.sideMaterial);
            wall.frustumCulled = false;
            this.sides.add(wall);
        }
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
        u.opaqueDielectric.value = lab.environment.id === 'ferrofluid';
        u.magneticShadow.value = c.magnetic.shadows;
        u.magneticAO.value = c.magnetic.occlusion;
        u.keyDirection.value.copy(this.view.directLights[0].position).normalize();
        u.keyIntensity.value = c.lighting.key;
        u.intensity.value = c.lighting.enabled ? c.lighting.intensity : 0;
        u.rotation.value = THREE.MathUtils.degToRad(c.lighting.rotation);
        u.absorption.value = c.rendering.absorptionDistance;
        u.tint.value.set(c.material.color);
        if (this.view.scene.background?.isColor) {
            u.backgroundColor.value.copy(this.view.scene.background);
        }
        this.mesh.position.y = this.level(lab);
        this.magneticEffects?.update(lab, this.mesh.position.y);
        const depth = lab.height * c.pool.fill;
        const opaque = c.rendering.metalness >= 0.99 || c.rendering.opacity >= 0.999;
        u.roughness.value = c.rendering.roughness;
        u.meniscus.value = c.pool.meniscus * (c.rendering.metalness >= 0.99 ? -1 : 1);
        this.caustics.update(lab, this.level(lab), u.meniscus.value);
        const options = c.lighting.caustics;
        u.causticMap.value = this.caustics.texture();
        u.causticStrength.value = options.bottom ? this.caustics.strength : 0;
        u.causticContrast.value = options.contrast;
        u.causticSoftness.value = options.softness;
        u.causticTexel.value = 1 / Number(options.resolution);
        u.waterLevel.value = this.level(lab);
        u.wallStrength.value = options.walls ? this.caustics.strength : 0;
        for (let i = 1; i <= 4; i++) {
            u[`wallMap${i}`].value = this.caustics.texture(i);
        }
        // Update only the base wall height; waves remain GPU-displaced.
        if (this.wallDepth !== depth) {
            this.wallDepth = depth;
            for (const wall of this.sides.children) {
                const positions = wall.geometry.attributes.position;
                for (let i = 0; i < positions.count; i++) {
                    positions.setY(i, i % 2 === 0 ? 0 : depth);
                }
                positions.needsUpdate = true;
            }
        }
        this.sides.position.y = -lab.height / 2;
        const material = this.sideMaterial;
        material.color.set(c.material.color);
        material.metalness = c.rendering.metalness;
        material.roughness = c.rendering.roughness;
        material.envMapIntensity = u.intensity.value * c.rendering.reflection;
        material.opacity = opaque ? 1 : Math.max(0.02, c.rendering.opacity);
        if (material.transparent === opaque) {
            material.transparent = !opaque;
            material.depthWrite = opaque;
            material.needsUpdate = true;
        }
        this.floor.visible = !opaque;
    }

    dispose() {
        this.caustics.dispose();
        this.magneticEffects?.dispose();
        this.view.group.remove(this.mesh);
        this.mesh.geometry.dispose();
        this.material.dispose();
        for (const mesh of [this.floor]) {
            this.view.group.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
        }
        this.view.group.remove(this.sides);
        for (const wall of this.sides.children) {
            wall.geometry.dispose();
        }
        this.sideMaterial.dispose();
    }
}