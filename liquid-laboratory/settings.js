export const environmentDefaults = {
    sandbox: {
        chamber: {
            width: 16,
            height: 10,
            depth: 6
        },
        emitter: {
            enabled: true,
            rate: 90,
            radius: 0.4,
            sway: true
        },
        obstacles: {
            enabled: true,
            radius: 1.05
        }
    }
};

export const environmentPresets = {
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
                    metalness: 0.9,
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