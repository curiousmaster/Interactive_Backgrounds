export const waterVertex = `
    uniform sampler2D state;
    varying vec2 vUv;
    varying vec3 world;
    void main() {
        vUv = uv;
        vec3 p = position;
        p.y += texture2D(state, uv).r;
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
    uniform float intensity;
    uniform float rotation;
    uniform float caustics;
    uniform float absorption;
    uniform vec3 tint;
    varying vec2 vUv;
    varying vec3 world;

    vec3 surfaceNormal(vec2 uv) {
        float x = texture2D(state, uv + vec2(texel.x, 0.0)).r
            - texture2D(state, uv - vec2(texel.x, 0.0)).r;
        float z = texture2D(state, uv + vec2(0.0, texel.y)).r
            - texture2D(state, uv - vec2(0.0, texel.y)).r;
        return normalize(vec3(-x / (2.0 * texel.x * dimensions.x), 1.0,
            -z / (2.0 * texel.y * dimensions.y)));
    }

    vec3 environmentColor(vec3 ray) {
        float c = cos(rotation);
        float s = sin(rotation);
        ray.xz = mat2(c, -s, s, c) * ray.xz;
        return textureCubeUV(environmentMap, ray, 0.035).rgb * intensity;
    }

    vec3 floorColor(vec2 p) {
        vec2 tile = abs(fract(p * 0.75) - 0.5);
        float grout = smoothstep(0.46, 0.49, max(tile.x, tile.y));
        return mix(vec3(0.34, 0.40, 0.42), vec3(0.12), grout);
    }

    void main() {
        vec3 n = surfaceNormal(vUv);
        vec3 eye = normalize(cameraPosition - world);
        if (dot(n, eye) < 0.0) {
            n = -n;
        }
        vec3 reflected = reflect(-eye, n);
        vec3 refracted = refract(-eye, n, 1.0 / ior);
        float f0 = pow((ior - 1.0) / (ior + 1.0), 2.0);
        float fresnel = f0 + (1.0 - f0) * pow(1.0 - max(dot(n, eye), 0.0), 5.0);
        float travel = max(0.0, (bottom - world.y) / min(-0.001, refracted.y));
        vec3 hit = world + refracted * travel;
        vec2 halfSize = dimensions * 0.5;
        float inside = step(abs(hit.x), halfSize.x) * step(abs(hit.z), halfSize.y);
        vec2 uv = clamp(hit.xz / dimensions + 0.5, 0.0, 1.0);
        vec3 normalAtFloor = surfaceNormal(uv);
        float curvature = length(surfaceNormal(uv + texel * 2.0) - normalAtFloor);
        float focus = 1.0 + caustics * min(2.0, curvature * 12.0);
        vec3 transmitted = mix(environmentColor(refracted), floorColor(hit.xz) * focus, inside);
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
