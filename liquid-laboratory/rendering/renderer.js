import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { correctEnvironmentTexture } from './environment-texture.js?v=20261202-seam';
import { PoolRenderer } from './heightfield-renderer.js';

const R = 0.105;

export class WebGLView {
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
        this.lightingMaps = [{ name: 'Procedural studio', file: 'procedural' }];
        this.lightingRoot = new URL('../../environments/', import.meta.url);
        this.lightingToken = 0;
        this.requestedMap = null;
        this.pendingLightingKey = null;
        this.lightingTimer = null;
        this.loadedMap = null;
        this.backgroundTexture = null;
        this.lightingError = '';
        this.perspective = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
        this.orthographic = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
        this.camera = this.perspective;
        this.ambientLight = new THREE.HemisphereLight(0xdcecff, 0x38435b, 2);
        this.scene.add(this.ambientLight);
        this.directLights = [];
        for (const [x, y, z, intensity] of [[-8, 12, 10, 4], [8, 4, -10, 3]]) {
            const light = new THREE.DirectionalLight(0xffffff, intensity);
            light.position.set(x, y, z);
            this.scene.add(light);
            this.directLights.push(light);
        }
        this.group = new THREE.Group();
        this.scene.add(this.group);
        this.matrix = new THREE.Matrix4();
        this.raycaster = new THREE.Raycaster();
        this.angle = Math.PI / 4;
        this.target = new THREE.Vector3();
        this.cameraSpan = 10;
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

    async loadLightingManifest() {
        try {
            const response = await fetch(new URL('environments.json', this.lightingRoot));
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            const manifest = await response.json();
            const entries = Array.isArray(manifest) ? manifest : manifest.environments;
            if (!Array.isArray(entries)) {
                throw new Error('Invalid environment manifest');
            }
            for (const entry of entries) {
                if (typeof entry.name !== 'string' || typeof entry.file !== 'string' ||
                    !/^[a-z0-9_.-]+\.(png|jpe?g|webp)$/i.test(entry.file)) {
                    continue;
                }
                if (!this.lightingMaps.some(item => {
                    return item.file === entry.file;
                })) {
                    this.lightingMaps.push({ name: entry.name, file: entry.file });
                }
            }
        }
        catch (error) {
            this.lightingError = `Environment manifest: ${error.message}`;
            console.warn(this.lightingError);
        }
    }

    async selectLightingMap(file, correction, key) {
        this.requestedMap = key;
        const token = ++this.lightingToken;
        if (file === 'procedural' || !this.lightingMaps.some(entry => {
            return entry.file === file;
        })) {
            this.scene.environment = this.environmentMap.texture;
            this.loadedMap?.dispose();
            this.loadedMap = null;
            this.scene.background = null;
            this.backgroundTexture?.dispose();
            this.backgroundTexture = null;
            return;
        }
        let texture;
        let generator;
        try {
            texture = await new THREE.TextureLoader().loadAsync(new URL(file, this.lightingRoot).href);
            if (token !== this.lightingToken) {
                return;
            }
            texture.colorSpace = THREE.SRGBColorSpace;
            texture.mapping = THREE.EquirectangularReflectionMapping;
            try {
                const corrected = correctEnvironmentTexture(texture, correction);
                if (corrected !== texture) {
                    texture.dispose();
                    texture = corrected;
                }
            }
            catch (error) {
                console.warn('Panorama correction unavailable:', error);
            }
            generator = new THREE.PMREMGenerator(this.renderer);
            const target = generator.fromEquirectangular(texture);
            this.loadedMap?.dispose();
            this.loadedMap = target;
            this.scene.background = null;
            this.backgroundTexture?.dispose();
            this.backgroundTexture = texture;
            texture = null;
            this.lightingError = '';
        }
        catch (error) {
            if (token === this.lightingToken) {
                this.loadedMap?.dispose();
                this.loadedMap = null;
                this.scene.background = null;
                this.backgroundTexture?.dispose();
                this.backgroundTexture = null;
                this.lightingError = `Environment map: ${error.message}`;
                console.warn(this.lightingError);
            }
        }
        finally {
            texture?.dispose();
            generator?.dispose();
        }
    }

    updateLighting(lab) {
        const lighting = lab.config.lighting;
        const correction = lighting.seamCorrection;
        const key = JSON.stringify([lighting.map, correction]);
        if (key !== this.pendingLightingKey) {
            this.pendingLightingKey = key;
            this.lightingToken++;
            clearTimeout(this.lightingTimer);
            const file = lighting.map;
            const snapshot = { ...correction };
            this.lightingTimer = setTimeout(() => {
                void this.selectLightingMap(file, snapshot, key);
            }, 180);
        }
        this.scene.environment = lighting.enabled
            ? (this.loadedMap ?? this.environmentMap).texture
            : null;
        this.scene.environmentIntensity = lighting.intensity;
        this.scene.environmentRotation.y = THREE.MathUtils.degToRad(lighting.rotation);
        this.scene.background = lighting.showBackground ? this.backgroundTexture : null;
        this.scene.backgroundRotation.y = this.scene.environmentRotation.y;
        this.scene.backgroundIntensity = lighting.backgroundIntensity;
        this.scene.backgroundBlurriness = Math.max( 0.001, lighting.backgroundBlurriness );
        this.ambientLight.intensity = lighting.ambient;
        this.directLights[0].intensity = lighting.key;
        this.directLights[1].intensity = lighting.fill;
        this.renderer.toneMappingExposure = lighting.exposure;
        for (const object of this.group.children) {
            if (object.userData.chamberGlass) {
                const material = object.material;
                if (lab.environment.id === 'ferrofluid') {
                    const physical = lab.config.magnetic.glassRefraction
                        && lab.config.chamber.renderMode === 'transmission';
                    const transmission = physical ? lab.config.chamber.transmission : 0;
                    if (material.transmission !== transmission || material.transparent === physical) {
                        material.transmission = transmission;
                        material.transparent = !physical;
                        material.opacity = physical ? 1 : lab.config.chamber.opacity;
                        material.side = physical ? THREE.FrontSide : THREE.DoubleSide;
                        material.needsUpdate = true;
                    }
                }
                const map = this.scene.environment;
                if (material.envMap !== map) {
                    material.envMap = map;
                    material.needsUpdate = true;
                }
                material.envMapIntensity = lighting.enabled
                    ? lighting.intensity * lab.config.chamber.reflection
                    : 0;
                material.envMapRotation.y = this.scene.environmentRotation.y;
            }
        }
    }

    clearGroup() {
        for (const object of [...this.group.children]) {
            object.geometry?.dispose();
            object.material?.dispose();
            this.group.remove(object);
        }
    }

    rebuild(lab) {
        this.poolView?.dispose();
        this.poolView = null;
        this.clearGroup();
        const depth = lab.config.view.mode === '3D' ? lab.depth : 0.6;
        const thickness = lab.config.chamber.glassThickness;
        const width = lab.width;
        const height = lab.height;
        lab.chamber.build(this.group);
        this.clipPlanes = [];
        if (['square', 'rectangle'].includes(lab.config.chamber.type)) {
            this.clipPlanes = [
                new THREE.Plane(new THREE.Vector3(1, 0, 0), width / 2),
                new THREE.Plane(new THREE.Vector3(-1, 0, 0), width / 2),
                new THREE.Plane(new THREE.Vector3(0, 1, 0), height / 2),
                new THREE.Plane(new THREE.Vector3(0, -1, 0), height / 2),
                new THREE.Plane(new THREE.Vector3(0, 0, 1), depth / 2),
                new THREE.Plane(new THREE.Vector3(0, 0, -1), depth / 2)
            ];
        }
        for (const obstacle of lab.obstacles) {
            const mesh = new THREE.Mesh(
                new THREE.SphereGeometry(obstacle.r, 24, 16),
                new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35 })
            );
            mesh.position.set(obstacle.x, obstacle.y, 0);
            this.group.add(mesh);
        }
        if (lab.pool) {
            this.poolView = new PoolRenderer(this, lab);
            this.angle = Math.PI / 4;
            this.target.set(0, 0, 0);
            return;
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
        this.surfaceTime = -Infinity;
        this.mask = null;
        this.surfaceCost = 0;
        this.angle = Math.PI / 4;
        this.target.set(0, 0, 0);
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
        if (threeD && view.orbit && !lab.pointer && !lab.contacts.size) {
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
        this.camera.position.add(this.target);
        this.camera.lookAt(this.target);
        this.cameraSpan = this.camera === this.perspective ? 2 * distance * Math.tan(THREE.MathUtils.degToRad(this.perspective.fov / 2)) : 2 * half;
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
        const optics = config.rendering;
        const physical = config.view.mode === '3D' && optics.opticalMode === 'physical' &&
            optics.transmission > 0 && optics.metalness < 1 && optics.opacity > 0;
        const transmission = physical ? optics.transmission * (1 - optics.metalness) * (1 - optics.opacity) : 0;
        const transparent = !physical && optics.opacity < 1;
        const previousTransmission = material.transmission > 0;
        material.opacity = physical ? 1 : optics.opacity;
        material.transmission = transmission;
        material.ior = optics.ior;
        material.thickness = optics.thickness;
        material.attenuationColor.set(config.material.color);
        material.attenuationDistance = optics.absorptionDistance;
        material.envMapIntensity = optics.reflection;
        if (material.transparent !== transparent || previousTransmission !== (transmission > 0)) {
            material.transparent = transparent;
            material.needsUpdate = true;
        }
        material.depthWrite = !transparent;
        material.clippingPlanes = this.clipPlanes;
    }

    updateSurface(lab) {
        const now = performance.now();
        const settings = lab.config.rendering;
        const interval = 1000 / settings.surfaceRate;
        if (this.surface && now - this.surfaceTime < Math.max(interval, settings.adaptive ? this.surfaceCost * 3 : 0)) {
            this.updateMaterial(this.surface.material, lab);
            this.surface.visible = true;
            return;
        }
        this.surfaceTime = now;
        const resolution = Math.round(settings.resolution);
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
            this.mask = null;
        }
        const size = Math.max(lab.width, lab.height, lab.depth) + 2;
        this.surface.scale.setScalar(size / 2);
        this.surface.reset();
        const strength = 80 * Math.pow(0.43 / size, 2);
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
        if (!this.mask) {
            this.mask = [];
            for (let z = 0; z < resolution; z++) {
                for (let y = 0; y < resolution; y++) {
                    for (let x = 0; x < resolution; x++) {
                        const wx = (x / resolution - 0.5) * size;
                        const wy = (y / resolution - 0.5) * size;
                        const wz = (z / resolution - 0.5) * size;
                        if (lab.chamber.distance(wx, wy, wz) > 0) {
                            this.mask.push(x + y * resolution + z * resolution * resolution);
                        }
                    }
                }
            }
        }
        for (const index of this.mask) {
            field[index] = 0;
        }
        this.surface.update();
        this.surfaceCost = this.surfaceCost * 0.8 + (performance.now() - now) * 0.2;
        this.updateMaterial(this.surface.material, lab);
        this.surface.visible = true;
    }

    renderMacro(lab) {
        if (!this.composer) {
            this.composer = new EffectComposer(this.renderer);
            this.macroRender = new RenderPass(this.scene, this.camera);
            this.macroBokeh = new BokehPass(this.scene, this.camera, {
                focus: 10, aperture: 0.001, maxblur: 0.01
            });
            this.composer.addPass(this.macroRender);
            this.composer.addPass(this.macroBokeh);
            this.composer.addPass(new OutputPass());
        }
        const size = this.renderer.getSize(new THREE.Vector2());
        if (!this.macroSize || !this.macroSize.equals(size)) {
            this.composer.setSize(size.x, size.y);
            this.macroSize = size.clone();
        }
        this.macroRender.camera = this.camera;
        this.macroBokeh.camera = this.camera;
        const m = lab.config.magnetic;
        this.macroBokeh.uniforms.focus.value = this.camera.position.distanceTo(this.target)
            + (m.focus - 0.5) * lab.width;
        this.macroBokeh.uniforms.aperture.value = m.aperture * 0.008;
        this.macroBokeh.uniforms.maxblur.value = m.aperture * 0.025;
        this.composer.render();
    }

    render(lab) {
        this.updateCamera(lab);
        this.updateLighting(lab);
        const background = lab.config.rendering.background;
        const alpha = background === 'transparent' ? 0 : background.length === 9 ? parseInt(background.slice(7), 16) / 255 : 1;
        this.renderer.setClearColor(background === 'transparent' ? 0 : background.slice(0, 7), alpha);
        if (lab.pool) {
            this.poolView.render(lab);
            const magnetic = lab.environment.id === 'ferrofluid';
            if (magnetic && lab.config.magnetic.macro) {
                this.renderMacro(lab);
            } else {
                this.renderer.render(this.scene, this.camera);
            }
            this.hud.textContent = `GPU heightfield · ${Math.round(lab.fps || 0)} FPS`;
            return;
        }
        const surfaceMode = lab.config.rendering.surface && lab.config.view.mode === '3D';
        this.drops.visible = !surfaceMode;
        if (surfaceMode) {
            this.updateSurface(lab);
        }
        else if (this.surface) {
            this.surface.visible = false;
        }
        if (!surfaceMode) {
            this.drops.count = Math.min(lab.particles.length, 3000);
            for (let i = 0; i < this.drops.count; i++) {
                const particle = lab.particles[i];
                this.matrix.makeTranslation(particle.x, particle.y, particle.z);
                this.drops.setMatrixAt(i, this.matrix);
            }
            this.drops.instanceMatrix.needsUpdate = true;
            this.updateMaterial(this.drops.material, lab);
        }
        if (lab.config.rendering.opacity === 0) {
            this.drops.visible = false;
            if (this.surface) {
                this.surface.visible = false;
            }
        }
        this.renderer.render(this.scene, this.camera);
        if (performance.now() - (this.hudTime ?? 0) > 250) {
            this.hudTime = performance.now();
            this.hud.textContent = `${lab.config.view.mode} · ${lab.particles.length} particles · ${Math.round(lab.fps || 0)} FPS`;
        }
    }

    pick(event, lab) {
        const rect = this.canvas.getBoundingClientRect();
        const pointer = new THREE.Vector2(
            (event.clientX - rect.left) / rect.width * 2 - 1,
            1 - (event.clientY - rect.top) / rect.height * 2
        );
        this.raycaster.setFromCamera(pointer, this.camera);
        if (lab.pool) {
            const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -this.poolView.level(lab));
            const hit = this.raycaster.ray.intersectPlane(plane, new THREE.Vector3());
            return hit || { x: 1e6, y: 0, z: 1e6 };
        }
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
        this.poolView?.dispose();
        this.clearGroup();
        this.lightingToken++;
        clearTimeout(this.lightingTimer);
        this.loadedMap?.dispose();
        this.backgroundTexture?.dispose();
        this.environmentMap.dispose();
        if (this.composer) {
            for (const pass of this.composer.passes) {
                pass.dispose?.();
            }
            this.composer.dispose();
        }
        this.renderer.dispose();
        this.hud.remove();
    }
}