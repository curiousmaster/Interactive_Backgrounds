export const environmentDefaults = {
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