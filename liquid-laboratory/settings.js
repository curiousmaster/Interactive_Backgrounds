export const environmentDefaults = {
    ferrofluid: {
        material: { preset: 'ferrofluid' },
        chamber: {
            type: 'square',
            width: 8,
            height: 2.8,
            opacity: 0.04,
            renderMode: 'transmission'
        },
        pool: {
            resolution: '512',
            fill: 0.30,
            rain: 0,
            waves: 0,
            meniscus: 0.008
        },
        view: { mode: '3D', tilt: 48, orbit: true, orbitSpeed: 3 },
        rendering: { roughness: 0.075, ior: 1.7, background: '#090b10' },
        lighting: { intensity: 1.8, caustics: { enabled: false } },
        interaction: { radius: 1.3, strength: 18, hover: true, tool: 'attract' }
    },
    'water-pool': {
        chamber: {
            type: 'square',
            width: 8,
            height: 4,
            opacity: 0.04,
            renderMode: 'transmission'
        },
        view: {
            mode: '3D',
            orbit: false,
            tilt: 42
        },
        interaction: {
            radius: 0.65,
            strength: 8
        }
    },
    sandbox: {
        chamber: {
            width: 8,
            height: 6,
            glassThickness: 0.22,
            glassRoughness: 0.015,
            glassIOR: 1.52
        },
        emitter: {
            enabled: true,
            rate: 55,
            radius: 0.65,
            sway: true
        },
        obstacles: {
            enabled: false,
            radius: 1.05
        }
    }
};

export const environmentPresets = {
    ferrofluid: {
        obsidian: { name: 'Obsidian Bloom', settings: {} },
        crown: {
            name: 'Magnetic Crown',
            settings: { magnetic: { pattern: 'ring', count: 8, spacing: 0.62, strength: 2.1 } }
        },
        needle: {
            name: 'Needle Forest',
            settings: { magnetic: { pattern: 'grid', count: 8, spacing: 0.36, sharpness: 3.2 } }
        },
        single: {
            name: 'Single Pole',
            settings: { magnetic: { pattern: 'single', radius: 2.4, strength: 2.4, pulse: 0.1 } }
        },
        copper: {
            name: 'Copper Sculpture',
            settings: { material: { color: '#55301d' }, rendering: { metalness: 1, roughness: 0.12 } }
        },
        silver: {
            name: 'Liquid Chrome',
            settings: { material: { color: '#c4ccd8' }, rendering: { metalness: 1, roughness: 0.045 } }
        },
        calm: {
            name: 'Interactive Stillness',
            settings: { magnetic: { strength: 0, pulse: 0 } }
        }
    },
    'water-pool': {
        clear: {
            name: 'Crystal Clear',
            settings: {}
        },
        rain: {
            name: 'Rainstorm',
            settings: {
                pool: { rain: 8 }
            }
        },
        waves: {
            name: 'Wave Laboratory',
            settings: {
                pool: { waves: 0.7, rain: 0 }
            }
        },
        still: {
            name: 'Still Water',
            settings: {
                pool: { rain: 0, waves: 0 }
            }
        },
        mercury: {
            name: 'Liquid Mercury',
            settings: {
                material: { preset: 'mercury' },
                pool: { caustics: 0 }
            }
        }
    },
    sandbox: {
        classic: {
            name: 'Classic Water',
            settings: {}
        },
        mercury: {
            name: 'Liquid Mercury',
            settings: {
                material: {
                    preset: 'mercury',
                    color: '#c6d3e2'
                },
                physics: {
                    viscosity: 0.015,
                    tension: 0.16
                },
                rendering: {
                    metalness: 1,
                    transmission: 0,
                    roughness: 0.12
                }
            }
        },
        honey: {
            name: 'Golden Honey',
            settings: {
                material: {
                    preset: 'honey',
                    color: '#eaa52b'
                },
                physics: {
                    viscosity: 0.32,
                    tension: 0.07
                },
                emitter: {
                    rate: 45
                }
            }
        },
        neon: {
            name: 'Neon Ink',
            settings: {
                material: {
                    preset: 'ink',
                    color: '#a855f7'
                },
                physics: {
                    viscosity: 0.06,
                    tension: 0.02
                },
                rendering: {
                    glow: 1.8,
                    transmission: 0,
                    background: '#090318'
                }
            }
        },
        planar: {
            name: 'Classic 2D',
            settings: {
                view: {
                    mode: '2D',
                    perspective: false,
                    orbit: false,
                    tilt: 0
                },
                chamber: {
                    renderMode: 'alpha',
                    edges: true
                }
            }
        },
        lowGravity: {
            name: 'Low Gravity',
            settings: {
                physics: {
                    gravity: 1.2
                },
                emitter: {
                    rate: 55
                }
            }
        }
    }
};