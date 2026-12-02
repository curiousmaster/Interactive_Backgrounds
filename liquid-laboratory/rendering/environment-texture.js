import * as THREE from 'three';

export function correctEnvironmentTexture(source, settings) {
    source.wrapS = THREE.RepeatWrapping;
    source.wrapT = THREE.ClampToEdgeWrapping;
    source.needsUpdate = true;

    if (!settings.enabled) {
        return source;
    }

    const image = source.image;
    const crop = Math.min(
        Math.max(0, Math.round(settings.borderRemoval)),
        Math.floor((image.width - 2) / 2)
    );
    const width = image.width - 2 * crop;
    const height = image.height;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(image, crop, 0, width, height, 0, 0, width, height);

    const pixels = context.getImageData(0, 0, width, height);
    blendPanoramaEdges(pixels.data, width, height, settings);
    context.putImageData(pixels, 0, 0);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = source.colorSpace;
    texture.mapping = source.mapping;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;
    return texture;
}

export function blendPanoramaEdges(data, width, height, settings) {
    const band = Math.min(
        Math.floor(width / 2),
        Math.max(1, Math.round(width * settings.blendWidth))
    );
    const strength = Math.max(0, Math.min(1, settings.strength));

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < band; x++) {
            const t = 1 - x / band;
            const weight = 0.5 * strength * t * t * (3 - 2 * t);
            const left = (y * width + x) * 4;
            const right = (y * width + width - 1 - x) * 4;

            for (let channel = 0; channel < 3; channel++) {
                const a = data[left + channel];
                const b = data[right + channel];
                data[left + channel] = Math.round(a + (b - a) * weight);
                data[right + channel] = Math.round(b + (a - b) * weight);
            }
        }
    }
}