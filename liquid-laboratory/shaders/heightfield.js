export const fullscreenVertex = `
    varying vec2 vUv;
    void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
    }
`;

export const waveFragment = `
    varying vec2 vUv;
    uniform sampler2D state;
    uniform vec2 texel;
    uniform vec2 coefficient;
    uniform vec2 center;
    uniform vec2 radius;
    uniform float impulse;
    uniform float damping;
    uniform float limitHeight;
    uniform float generator;
    uniform float time;

    void main() {
        vec2 s = texture2D(state, vUv).rg;
        float left = texture2D(state, vUv - vec2(texel.x, 0.0)).r;
        float right = texture2D(state, vUv + vec2(texel.x, 0.0)).r;
        float down = texture2D(state, vUv - vec2(0.0, texel.y)).r;
        float up = texture2D(state, vUv + vec2(0.0, texel.y)).r;
        float velocity = (s.y + coefficient.x * (left + right - 2.0 * s.x)
            + coefficient.y * (down + up - 2.0 * s.x)) * damping;
        float r = length((vUv - center) / radius);
        velocity += impulse * exp(-r * r * 4.0) * (1.0 - r * r * 4.0);
        velocity += generator * sin(time * 5.0) * exp(-vUv.x * 80.0);
        float h = clamp(s.x + velocity, -limitHeight, limitHeight);
        gl_FragColor = vec4(h, h - s.x, 0.0, 1.0);
    }
`;
