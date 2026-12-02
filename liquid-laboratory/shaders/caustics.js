// Forward-project the wave mesh onto a receiver plane. The Jacobian of
// the projection estimates irradiance; additive blending accumulates folds.
export const causticsVertex = `
    uniform sampler2D state;
    uniform vec2 dimensions;
    uniform vec2 texel;
    uniform float level;
    uniform float bottom;
    uniform float ior;
    uniform float meniscus;
    uniform vec3 lightDirection;
    uniform int receiver;
    varying vec2 source;
    varying vec2 projected;
    varying vec3 hit;
    varying float valid;

    float heightAt(vec2 p) {
        p = clamp(p, 0.0, 1.0);
        vec2 edge = min(p, 1.0 - p) * dimensions;
        return texture2D(state, p).r
            + meniscus * exp(-min(edge.x, edge.y) * 12.0);
    }

    void main() {
        source = uv;
        vec3 p = vec3((uv.x - 0.5) * dimensions.x,
            level + heightAt(uv), (uv.y - 0.5) * dimensions.y);
        float dx = heightAt(uv + vec2(texel.x, 0.0))
            - heightAt(uv - vec2(texel.x, 0.0));
        float dz = heightAt(uv + vec2(0.0, texel.y))
            - heightAt(uv - vec2(0.0, texel.y));
        vec3 n = normalize(vec3(-dx / (2.0 * texel.x * dimensions.x),
            1.0, -dz / (2.0 * texel.y * dimensions.y)));
        vec3 ray = refract(-lightDirection, n, 1.0 / ior);
        float t = 0.0;
        float component = ray.y;
        float distanceToPlane = bottom - p.y;
        if (receiver == 1 || receiver == 2) {
            component = ray.x;
            distanceToPlane = (receiver == 1 ? -0.5 : 0.5) * dimensions.x - p.x;
        } else if (receiver == 3 || receiver == 4) {
            component = ray.z;
            distanceToPlane = (receiver == 3 ? -0.5 : 0.5) * dimensions.y - p.z;
        }
        valid = abs(component) > 0.0001 ? 1.0 : 0.0;
        t = distanceToPlane / (abs(component) > 0.0001 ? component : 0.0001);
        valid *= step(0.0, t);
        hit = p + ray * clamp(t, 0.0, 100.0);
        if (receiver == 0) {
            projected = hit.xz / dimensions + 0.5;
        } else if (receiver <= 2) {
            projected = vec2(hit.z / dimensions.y + 0.5,
                (hit.y - bottom) / max(level - bottom, 0.001));
        } else {
            projected = vec2(hit.x / dimensions.x + 0.5,
                (hit.y - bottom) / max(level - bottom, 0.001));
        }
        gl_Position = vec4(projected * 2.0 - 1.0, 0.0, 1.0);
    }
`;

export const causticsFragment = `
    uniform vec2 dimensions;
    uniform float bottom;
    uniform float level;
    uniform float sharpness;
    uniform float attenuation;
    uniform int receiver;
    varying vec2 source;
    varying vec2 projected;
    varying vec3 hit;
    varying float valid;

    void main() {
        if (valid < 0.999 || any(greaterThan(abs(hit.xz), dimensions * 0.5 + 0.001))
            || hit.y < bottom - 0.001 || hit.y > level + 0.001) {
            discard;
        }
        vec2 a = dFdx(source);
        vec2 b = dFdy(source);
        vec2 c = dFdx(projected);
        vec2 d = dFdy(projected);
        float original = abs(a.x * b.y - a.y * b.x);
        float area = abs(c.x * d.y - c.y * d.x);
        float energy = clamp(original / max(area, 0.00000001), 0.0, 12.0);
        if (receiver != 0) {
            float width = receiver <= 2 ? dimensions.x : dimensions.y;
            energy *= width / max(level - bottom, 0.001);
        }
        energy = mix(min(energy, 2.0), energy, sharpness);
        energy *= exp(-attenuation * max(level - hit.y, 0.0));
        gl_FragColor = vec4(vec3(energy), 1.0);
    }
`;

export const causticsSampling = `
    uniform sampler2D causticMap;
    uniform float causticStrength;
    uniform float causticContrast;
    uniform float causticSoftness;
    uniform float causticTexel;

    float causticLight(vec2 uv) {
        vec2 offset = vec2(causticTexel * causticSoftness * 4.0, 0.0);
        float energy = texture2D(causticMap, uv).r * 0.4;
        energy += texture2D(causticMap, clamp(uv + offset, 0.0, 1.0)).r * 0.15;
        energy += texture2D(causticMap, clamp(uv - offset, 0.0, 1.0)).r * 0.15;
        energy += texture2D(causticMap, clamp(uv + offset.yx, 0.0, 1.0)).r * 0.15;
        energy += texture2D(causticMap, clamp(uv - offset.yx, 0.0, 1.0)).r * 0.15;
        float focused = pow(max(energy, 0.0), causticContrast);
        return mix(1.0, clamp(focused, 0.12, 6.0), causticStrength);
    }
`;