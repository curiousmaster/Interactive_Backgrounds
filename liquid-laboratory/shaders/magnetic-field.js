// Phenomenological Rosensweig-pattern model, not a Maxwell/MHD solver.
export const magneticFragment = `
    varying vec2 vUv;
    uniform sampler2D state;
    uniform vec2 texel;
    uniform vec2 dimensions;
    uniform vec3 poles[8];
    uniform int poleCount;
    uniform float fieldRadius;
    uniform float spacing;
    uniform float threshold;
    uniform float sharpness;
    uniform float response;
    uniform float smoothing;
    uniform float stepTime;
    uniform vec3 pointerField;
    uniform float pointerRadius;
    uniform vec2 bounds;
    uniform float organic;
    uniform bool conserveVolume;
    uniform float elevation;
    uniform float time;

    float field(vec2 p, vec3 pole, float radius) {
        vec2 d = (p - pole.xy) / max(radius, 0.01);
        return pole.z / pow(1.0 + dot(d, d) + elevation * elevation * 0.25, 2.5);
    }

    void main() {
        vec2 p = (vUv - 0.5) * dimensions;
        float magnetic = 0.0;
        for (int i = 0; i < 8; i++) {
            if (i < poleCount) {
                magnetic += field(p, poles[i], fieldRadius);
            }
        }
        magnetic += field(p, pointerField, pointerRadius);
        float activation = smoothstep(threshold, threshold + 0.9, magnetic);
        // Three wave vectors at 120 degrees form a hexagonal instability lattice.
        float k = 6.2831853 / spacing;
        vec2 gradient = vec2(0.0);
        for (int i = 0; i < 8; i++) {
            if (i < poleCount) {
                gradient += (poles[i].xy - p) * field(p, poles[i], fieldRadius);
            }
        }
        vec2 q = p + organic * (0.13 * vec2(sin(p.y * 2.1 + time * 0.3),
            sin(p.x * 2.4 - time * 0.2)) + 0.06 * gradient);
        float lattice = (cos(k * q.x)
            + cos(k * dot(q, vec2(-0.5, 0.8660254)))
            + cos(k * dot(q, vec2(-0.5, -0.8660254)))) / 3.0;
        float peak = pow(max(0.0, lattice), sharpness);
        float rim = smoothstep(0.0, spacing, min(min(vUv.x, 1.0 - vUv.x) * dimensions.x,
            min(vUv.y, 1.0 - vUv.y) * dimensions.y));
        float target = rim * activation * (0.12 + min(magnetic, 3.0) * 0.36)
            * (peak - (conserveVolume ? 0.12 : 0.0));
        vec2 old = texture2D(state, vUv).rg;
        float average = 0.25 * (
            texture2D(state, vUv + vec2(texel.x, 0.0)).r
            + texture2D(state, vUv - vec2(texel.x, 0.0)).r
            + texture2D(state, vUv + vec2(0.0, texel.y)).r
            + texture2D(state, vUv - vec2(0.0, texel.y)).r);
        float acceleration = response * response * (target - old.x)
            - 1.65 * response * old.y + smoothing * 100.0 * (average - old.x);
        float velocity = old.y + acceleration * stepTime;
        float h = clamp(old.x + velocity * stepTime, bounds.x, bounds.y);
        gl_FragColor = vec4(h, (h - old.x) / stepTime, 0.0, 1.0);
    }
`;