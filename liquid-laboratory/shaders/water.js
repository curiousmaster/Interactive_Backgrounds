import { causticsSampling } from './caustics.js';

export const waterVertex = `
    uniform sampler2D state;
    uniform float meniscus;
    uniform vec2 dimensions;
    varying vec2 vUv;
    varying vec3 world;
    void main() {
        vUv = uv;
        vec3 p = position;
        vec2 edge = min(uv, 1.0 - uv) * dimensions;
        float rim = meniscus * exp(-min(edge.x, edge.y) * 12.0);
        p.y += texture2D(state, uv).r + rim;
        world = (modelMatrix * vec4(p, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
    }
`;

export const waterFragment = `
    #include <common>
    #include <cube_uv_reflection_fragment>
    uniform sampler2D state;
    uniform sampler2D environmentMap;
    uniform vec2 texel;
    uniform vec2 dimensions;
    uniform float bottom;
    uniform float ior;
    uniform float opacity;
    uniform float transmission;
    uniform float reflection;
    uniform float metalness;
    uniform bool opaqueDielectric;
    uniform float magneticShadow;
    uniform float magneticAO;
    uniform vec3 keyDirection;
    uniform float keyIntensity;
    uniform float intensity;
    uniform float rotation;
    ${causticsSampling}
    uniform sampler2D wallMap1;
    uniform sampler2D wallMap2;
    uniform sampler2D wallMap3;
    uniform sampler2D wallMap4;
    uniform float wallStrength;
    uniform float waterLevel;
    uniform float absorption;
    uniform float roughness;
    uniform float meniscus;
    uniform vec3 tint;
    uniform vec3 backgroundColor;
    varying vec2 vUv;
    varying vec3 world;

    float heightAt(vec2 uv) {
        uv = clamp(uv, 0.0, 1.0);
        vec2 edge = min(uv, 1.0 - uv) * dimensions;
        return texture2D(state, uv).r
            + meniscus * exp(-min(edge.x, edge.y) * 12.0);
    }

    vec3 surfaceNormal(vec2 uv) {
        float x = heightAt(uv + vec2(texel.x, 0.0))
            - heightAt(uv - vec2(texel.x, 0.0));
        float z = heightAt(uv + vec2(0.0, texel.y))
            - heightAt(uv - vec2(0.0, texel.y));
        return normalize(vec3(-x / (2.0 * texel.x * dimensions.x), 1.0,
            -z / (2.0 * texel.y * dimensions.y)));
    }

    float surfaceVisibility(vec3 direction) {
        if (direction.y <= 0.0) {
            return 0.0;
        }
        float visibility = 1.0;
        float base = heightAt(vUv);
        for (int i = 1; i <= 20; i++) {
            float distance = float(i) * 0.055;
            vec2 uv = vUv + direction.xz * distance / dimensions;
            if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) {
                break;
            }
            float obstruction = heightAt(uv) - base - direction.y * distance;
            visibility = min(visibility, 1.0 - smoothstep(0.015, 0.08, obstruction));
        }
        return visibility;
    }

    float ambientVisibility() {
        float obstruction = 0.0;
        float base = heightAt(vUv);
        for (int i = 0; i < 8; i++) {
            float angle = float(i) * 0.785398;
            vec2 offset = vec2(cos(angle), sin(angle)) * 0.18 / dimensions;
            obstruction += smoothstep(0.02, 0.24, heightAt(vUv + offset) - base);
        }
        return 1.0 - obstruction / 8.0;
    }

    vec3 environmentColor(vec3 ray) {
        float c = cos(rotation);
        float s = sin(rotation);
        ray.xz = mat2(c, -s, s, c) * ray.xz;
        return textureCubeUV(environmentMap, ray, roughness).rgb * intensity;
    }

    vec3 floorColor(vec2 p) {
        vec2 tile = abs(fract(p * 0.75) - 0.5);
        float grout = smoothstep(0.46, 0.49, max(tile.x, tile.y));
        return mix(vec3(0.24, 0.30, 0.32), vec3(0.09), grout);
    }

    void main() {
        vec3 n = surfaceNormal(vUv);
        vec3 eye = normalize(cameraPosition - world);
        if (dot(n, eye) < 0.0) {
            n = -n;
        }
        vec3 reflected = reflect(-eye, n);
        float ao = 1.0;
        float shadow = 1.0;
        if (opaqueDielectric) {
            ao = mix(1.0, ambientVisibility(), magneticAO);
            shadow = mix(1.0, surfaceVisibility(keyDirection), magneticShadow);
        }
        float highlight = pow(max(dot(n, normalize(eye + keyDirection)), 0.0),
            mix(180.0, 12.0, roughness)) * keyIntensity * shadow;
        if (metalness >= 0.99) {
            vec3 silver = environmentColor(reflected) * reflection * tint * ao;
            if (opaqueDielectric) {
                silver += tint * highlight * 0.2;
            }
            gl_FragColor = vec4(silver, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            return;
        }
        if (opaqueDielectric) {
            float f0 = pow((ior - 1.0) / (ior + 1.0), 2.0);
            float facing = max(dot(n, eye), 0.0);
            float fresnel = f0 + (1.0 - f0) * pow(1.0 - facing, 5.0);
            vec3 specular = environmentColor(reflected) * reflection;
            vec3 diffuse = tint * environmentColor(n) * 0.35;
            vec3 color = mix(diffuse * ao, specular * mix(ao, 1.0, 0.4), fresnel)
                + vec3(highlight * 0.08);
            gl_FragColor = vec4(color, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            return;
        }
        vec3 refracted = refract(-eye, n, 1.0 / ior);
        float f0 = pow((ior - 1.0) / (ior + 1.0), 2.0);
        float fresnel = f0 + (1.0 - f0) * pow(1.0 - max(dot(n, eye), 0.0), 5.0);
        // Find the first exit from the rectangular water volume.
        vec2 halfSize = dimensions * 0.5;
        vec2 safeRay = vec2(
            abs(refracted.x) < 0.00001 ? 0.00001 : refracted.x,
            abs(refracted.z) < 0.00001 ? 0.00001 : refracted.z
        );
        vec2 wall = sign(safeRay) * halfSize;
        vec2 wallTime = max(vec2(0.0), (wall - world.xz) / safeRay);
        float floorTime = refracted.y < -0.00001
            ? max(0.0, (bottom - world.y) / refracted.y)
            : 100000.0;
        float travel = min(floorTime, min(wallTime.x, wallTime.y));
        vec3 hit = world + refracted * travel;
        vec2 uv = clamp(hit.xz / dimensions + 0.5, 0.0, 1.0);
        float focus = causticLight(uv);
        vec3 transmitted;
        if (floorTime <= min(wallTime.x, wallTime.y)) {
            transmitted = floorColor(hit.xz) * focus;
        } else {
            // Approximate transmission through the side glass into the dark scene.
            vec2 wallUV = vec2(0.0, clamp((hit.y - bottom) / max(waterLevel - bottom, 0.001), 0.0, 1.0));
            float energy;
            if (wallTime.x < wallTime.y) {
                wallUV.x = uv.y;
                energy = wall.x < 0.0 ? texture2D(wallMap1, wallUV).r : texture2D(wallMap2, wallUV).r;
            } else {
                wallUV.x = uv.x;
                energy = wall.y < 0.0 ? texture2D(wallMap3, wallUV).r : texture2D(wallMap4, wallUV).r;
            }
            transmitted = backgroundColor + vec3(0.12) * wallStrength * min(energy, 4.0);
        }
        transmitted *= exp(-vec3(0.12, 0.035, 0.018) * travel / max(absorption, 0.1));
        transmitted = mix(transmitted * tint, tint, opacity);
        vec3 reflectedColor = environmentColor(reflected) * reflection;
        vec3 color = mix(transmitted, reflectedColor, clamp(fresnel + metalness, 0.0, 1.0));
        color = mix(tint, color, max(transmission, metalness));
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }
`;