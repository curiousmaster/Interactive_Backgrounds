// Change "folder" to match your directory names.
// Each directory should contain its own index.html.
// Add one or more category names to each background's tags array.

export const backgrounds = [
    {
        name: "Acoustic Silk",
        folder: "acoustic-silk",
        tags: ["abstract", "fabric", "interactive"],
        description:
            "Translucent sheets ripple like suspended silk. " +
            "Move your pointer to pluck the fabric; click or tap to release a larger wave.",
    },
    {
        name: "Asteroids — Deep Field",
        folder: "asteroids",
        tags: ["space", "games", "interactive", "3d"],
        description:
            "A drifting nebula frames a glowing asteroid field with explosive impacts. " +
            "Watch the autopilot weave through debris, or take control and blast your way through.",
    },
    {
        name: "Aurora Ribbons",
        folder: "aurora-ribbons",
        tags: ["colorful", "nature", "space", "ribbons"],
        description:
            "Curtains of luminous color drift through the darkness " +
            "like an abstract northern sky.",
    },
    {
        name: "Blob Grid Evolved",
        folder: "blob-grid-evolved",
        tags: ["abstract", "colorful"],
        description:
            "A field of luminous dots swells into soft, shifting blobs, " +
            "turning a simple grid into a living surface.",
    },
    {
        name: "Borrowed Dimensions",
        folder: "borrowed-dimensions",
        tags: ["abstract", "geometric"],
        description:
            "Geometric forms shift between shapes and dimensions, " +
            "creating a gently unfolding spatial illusion.",
    },
    {
        name: "Breathing Caverns",
        folder: "breathing-caverns",
        tags: ["interactive", "nature"],
        description:
            "Layers of illuminated cave walls breathe around a dark opening. " +
            "Move your pointer to reveal their depth.",
    },
    {
        name: "Chaos Game: Fractal Universe",
        folder: "chaos-game",
        tags: ["fractal", "mathematics", "3d", "interactive"],
        description:
            "Explore an evolving universe of mathematical fractals generated through chaos theory. " +
            "Switch between fractal algorithms, customize visual effects, and navigate luminous structures in interactive 2D or 3D.",
        thumbnail: {
            renderWidth: 960,
            renderHeight: 540,
            captureTimes: [5000],
            navigationTimeout: 60000,
            captureTimeout: 90000,
            retries: 3
        }
    },
    {
        name: "Capillary Light",
        folder: "capillary-light",
        tags: ["colorful", "fluids", "interactive"],
        description:
            "Luminous ink spreads through branching channels, blending where " +
            "colors meet. Your pointer feeds fresh color into the network.",
    },
    {
        name: "Chromatic Faults",
        folder: "chromatic-faults",
        tags: ["abstract", "colorful", "interactive"],
        description:
            "Fine fractures carry pulses of color through branching paths; " +
            "your pointer bends their course.",
    },
    {
        name: "Chromatic Reflections",
        folder: "chromatic-reflections",
        tags: ["abstract", "3d", "physics", "particles", "interactive"],
        description:
            "Luminous particles bounce between the two focal points of a transparent, rugby-shaped 3D spheroid, " +
            "splitting into new particles and weaving intricate rainbow light trails. " +
            "Explore volumetric effects, glowing filaments, dynamic reflections, and cinematic camera movement.",
    },
    {
        name: "Chromatic Ribbons",
        folder: "chromatic-ribbons",
        tags: ["colorful", "interactive", "ribbons"],
        description:
            "Wandering points weave translucent connections into glowing ribbons. " +
            "Move your pointer to bend their paths; click or tap to start a new composition.",
    },
    {
        name: "Clockwork Garden",
        folder: "clockwork-garden",
        tags: ["geometric", "interactive", "nature"],
        description:
            "Fine stems grow into rotating gears and geometric flowers, " +
            "then retract. Your pointer awakens nearby mechanisms.",
    },
    {
        name: "Cloud Odyssey",
        folder: "cloud-odyssey",
        tags: ["clouds", "weather", "interactive", "3d"],
        description: "An endless flight through evolving volumetric clouds, with dynamic weather, sunlight and atmospheric effects.",
        thumbnail: {
            renderWidth: 960,
            renderHeight: 540,
            captureTimes: [5000],
            navigationTimeout: 60000,
            captureTimeout: 90000,
            retries: 3
        }
    },
    {
        name: "Constellation Network",
        folder: "constellation-network",
        tags: ["particles", "space"],
        description:
            "Drifting stars form fleeting connections, " +
            "creating a constellation that continually redraws itself.",
    },
    {
        name: "Echo Architecture",
        folder: "echo-architecture",
        tags: ["architecture", "geometric", "3d"],
        description:
            "Wireframe structures unfold and dissolve, " +
            "suggesting impossible buildings suspended in darkness.",
    },
    {
        name: "Elastic Mesh",
        folder: "elastic-mesh",
        tags: ["fabric", "geometric", "interactive"],
        description:
            "A delicate mesh stretches and relaxes as your pointer " +
            "disturbs its woven surface.",
    },
    {
        name: "Ember Migration",
        folder: "ember-migration",
        tags: ["interactive", "particles"],
        description:
            "Glowing embers travel in loose flocks, gathering into shifting formations. " +
            "Your pointer attracts them like a warm beacon; click or tap to release a cooling wave.",
    },
    {
        name: "Floating Tesserae",
        folder: "floating-tesserae",
        tags: ["colorful", "geometric", "interactive", "3d"],
        description:
            "Translucent mosaic tiles drift apart and reassemble into flowing " +
            "patches of color. Your pointer opens a gap that gently closes behind it.",
    },
    {
        name: "Flowing Glyphs",
        folder: "flowing-glyphs",
        tags: ["abstract", "digital"],
        description:
            "Streams of glowing glyphs flow through the scene, " +
            "creating a quiet, digital atmosphere.",
    },
    {
        name: "Frostlight Windows",
        folder: "frostlight-windows",
        tags: ["interactive", "nature", "optics"],
        description:
            "Fine frost branches spread across a dark glass-like surface. " +
            "Your pointer melts a clear opening; the crystals gradually return after it passes.",
    },
    {
        name: "Glass Tides",
        folder: "glass-tides",
        tags: ["abstract", "optics"],
        description:
            "Translucent glass plates drift above a hidden pattern, " +
            "bending its appearance as they shift and tilt.",
    },
    {
        name: "Gravity Calligraphy",
        folder: "gravity-calligraphy",
        tags: ["interactive", "ribbons", "space"],
        description:
            "Luminous ribbons curl through wandering gravity wells. " +
            "Move your pointer to attract them; click or tap to send them spiraling outward.",
    },
    {
        name: "Hexagonal Nexus",
        folder: "hexagonal-nexus",
        tags: ["abstract", "geometric", "interactive", "3d" ],
        description:
            "A living three-dimensional landscape of hexagonal tiles, " +
            "shaped by dynamic waves, flowing energy and cinematic lighting. " +
            "Move your pointer to disturb the surface, or click and tap " +
            "to unleash expanding shockwaves. Explore floating geometry, " +
            "iridescent materials, cellular automata and infinite landscapes " +
            "through 15 configurable visual effects and 12 built-in presets.",
    },
    {
        name: "Impossible Windows",
        folder: "impossible-windows",
        tags: ["abstract", "architecture"],
        description:
            "Floating windows reveal fragments of alternate motion, " +
            "layering different rhythms within one scene.",
    },
    {
        name: "Koch Snowflake",
        folder: "koch-snowflake",
        tags: ["interactive", "fractals", "geometry", "3d"],
        description:
            "A glowing dot traces Koch snowflakes in 2D and glass-faced polyhedra in 3D. " +
            "Each completed shape shrinks into a nested stack, leaving room for the next.",
    },
    {
        name: "Life of Math",
        folder: "life-of-math",
        tags: ["math", "3d", "generative", "interactive", "infinite"],
        description:
            "Explore the hidden geometry of mathematics through luminous, evolving paths generated from the infinite digits of Pi, Euler's number, the Golden Ratio, and other constants. " +
            "Transform digits into 2D and 3D movement using pairs, triplets, and quadruplets, with customizable visual effects, dynamic camera tracking, and randomized mathematical worlds.",
    },
    {
        name: "Liquid Interference",
        folder: "liquid-interference",
        tags: ["colorful", "fluids"],
        description:
            "Overlapping waves create liquid patterns, bright seams, " +
            "and shifting pockets of color.",
    },
    {
        name: "Liquid Laboratory",
        folder: "liquid-laboratory",
        tags: [
            "physics",
            "fluid",
            "simulation",
            "interactive",
            "experimental"
        ],
        description:
            "An extensible liquid simulation laboratory featuring multiple " +
            "environments powered by a shared fluid physics engine. " +
            "Experiment with gravity, viscosity, surface tension, materials, " +
            "emitters and obstacles. Interact with flowing liquids using " +
            "your mouse or touchscreen, and customize each simulation " +
            "through a dynamic environment-specific settings editor.",
    },
    {
        name: "Living Atlas",
        folder: "living-atlas",
        tags: ["interactive", "nature", "particles"],
        description:
            "Contours, particles, memories, and flowing light share " +
            "a living landscape that responds to exploration.",
    },
    {
        name: "Luminous Sediments",
        folder: "luminous-sediments",
        tags: ["fluids", "interactive", "particles"],
        description:
            "Glowing grains settle into layered dunes. Gentle currents loosen " +
            "them, while your pointer lifts them into drifting clouds.",
    },
    {
        name: "Magnetic Particles",
        folder: "magnetic-particles",
        tags: ["interactive", "particles"],
        description:
            "A cloud of glowing particles responds to magnetic forces, " +
            "gathering and scattering around your pointer.",
    },
    {
        name: "Melody Currents",
        folder: "melody-currents",
        tags: ["interactive", "music", "ribbons"],
        description:
            "Swirling musical staves carry drifting notes and rests. " +
            "Move your pointer to curl the ribbons around it; click or tap to send a ripple through the music.",
    },
    {
        name: "Memory Fossils",
        folder: "memory-fossils",
        tags: ["abstract", "interactive", "nature"],
        description:
            "Crystal-like traces emerge and age into delicate fossils, " +
            "preserving echoes of your interaction.",
    },
    {
        name: "Mirage Loom",
        folder: "mirrage-loom",
        tags: ["fabric", "interactive", "optics"],
        description:
            "Fine stripe layers slide across one another, forming shifting " +
            "moiré patterns. Your pointer bends the weave like a lens.",
    },
    {
        name: "Negative Constellations",
        folder: "negative-constellations",
        tags: ["abstract", "interactive", "space"],
        description:
            "Dark openings drift through a luminous field, joined by shadow " +
            "lines. Your pointer parts them to reveal light.",
    },
    {
        name: "Orbital Trails",
        folder: "orbital-trails",
        tags: ["abstract", "space"],
        description:
            "Luminous paths curl around invisible centers, " +
            "leaving graceful traces of their motion.",
    },
    {
        name: "Orbiting Silence",
        folder: "orbiting-silence",
        tags: ["interactive", "space"],
        description:
            "Fine arcs orbit invisible centers and briefly align. " +
            "Your pointer gathers nearby arcs into a temporary orbit.",
    },
    {
        name: "Origami Horizons",
        folder: "origami-horizons",
        tags: ["geometric", "interactive", "nature"],
        description:
            "Translucent triangular folds lift and settle into an abstract " +
            "landscape. Your pointer raises nearby ridges.",
    },
    {
        name: "Pacman",
        folder: "pacman",
        tags: ["colorful", "games", "interactive", "3d"],
        description:
            "Pac-Man munches glowing pellets as ghosts close in through a neon maze. " +
            "Drop a power pellet into a cleared corridor and watch the chase reverse.",
    },
    {
        name: "Paper Weather",
        folder: "paper-weather",
        tags: ["geometric", "interactive", "nature"],
        description:
            "Folded shapes float through gentle gusts, " +
            "tumbling and opening as your pointer stirs the air.",
    },
    {
        name: "Phase Lanterns",
        folder: "phase-lanterns",
        tags: ["geometric", "interactive"],
        description:
            "Floating halos morph between rings, polygons, and interrupted loops. " +
            "Your pointer draws nearby lanterns into a shared rhythm.",
    },
    {
        name: "Plasma Reactor",
        folder: "plasma-reactor",
        tags: ["colorful", "particles"],
        description:
            "A suspended sphere of superheated plasma held together by an invisible magnetic field. Brilliant filaments " +
            "arc around the surface, occasionally erupting into energetic discharges.",
    },
    {
        name: "Polarized Secrets",
        folder: "polarized-secrets",
        tags: ["geometric", "interactive", "optics"],
        description:
            "Hidden geometric layers become visible beneath a moving lens. " +
            "Move your pointer to reveal them; scroll to rotate the lens and uncover different patterns.",
    },
    {
        name: "Prismatic Rain",
        folder: "prismatic-rain",
        tags: ["colorful", "interactive", "optics"],
        description:
            "Falling strokes of light split into spectral trails as they " +
            "cross prism bands. Your pointer becomes another prism.",
    },
    {
    	name: "Quantum Ant Colony",
    	folder: "quantum-ant-colony",
    	tags: ["simulation", "cellular-automata", "math", "3d", "interactive"],
    	description:
        	"Langton's ants rewrite glowing cells across planes, cubes, cylinders, and tori. " +
            "Explore emergent highways, interacting colonies, and richly illuminated 3D geometry.",
    },
    {
        name: "Refractive Infinity",
        folder: "refractive-infinity",
        tags: ["abstract", "3d", "glass", "interactive" ],
        description:
            "Travel through an infinite universe of refractive " +
            "crystalline structures, spectral reflections and " +
            "living energy fields. Procedural geometry and " +
            "GPU ray marching create an ever-changing optical world.",
            thumbnail: {
                renderWidth: 960,
                renderHeight: 540,
                captureTimes: [10000],
                navigationTimeout: 60000,
                captureTimeout: 90000,
                retries: 2
            }
    },
    {
        name: "Resonant Pools",
        folder: "resonant-pools",
        tags: ["fluids", "interactive"],
        description:
            "Ripples from scattered pools reinforce and cancel one another, " +
            "forming bright seams. Your pointer adds a source to reshape the pattern.",
    },
    {
        name: "Scanning Light",
        folder: "scanning-light",
        tags: ["abstract", "optics"],
        description:
            "Bands of light sweep across the surface, revealing details " +
            "before they disappear into darkness.",
    },
    {
        name: "Shadow Organisms",
        folder: "shadow-organisms",
        tags: ["abstract", "interactive"],
        description:
            "Soft shadow creatures drift across the surface, " +
            "retreating from the light around your pointer.",
    },
    {
        name: "Signal Archaeology",
        folder: "signal-archaeology",
        tags: ["digital", "interactive"],
        description:
            "Broken waveforms and scattered diagrams drift through darkness. " +
            "Move nearby to tune them into clarity.",
    },
    {
        name: "Solar Herbarium",
        folder: "solar-herbarium",
        tags: ["interactive", "nature"],
        description:
            "Translucent leaves slowly unfurl as moving light reveals their veins. " +
            "Your pointer illuminates the foliage like a soft spotlight.",
    },
        {
        name: "Solar System",
        folder: "solar-system",
        tags: ["space", "astronomy", "3d", "interactive"],
        description:
            "Explore the Sun, planets, moons, and rings in a top-down 2D atlas or an interactive 3D view. " +
            "Adjust the simulation clock and hover or tap to inspect celestial bodies.",
    },
    {
        name: "Spectral Prism",
        folder: "spectral-prism",
        tags: [
            "3d",
            "physics",
            "optics",
            "interactive",
            "simulation"
        ],
        description:
            "A constellation of rotating glass prisms transforms white light " +
            "into evolving networks of spectral rays. Light refracts, reflects " +
            "and travels between optical objects, creating a continuously " +
            "changing three-dimensional display of colour and illumination.",
    },
    {
        name: "Stellar Extreme",
        folder: "stellar-extreme",
        tags: ["colorful", "particles", "space"],
        description:
            "Explore a cinematic 3D universe where glowing stars drift, attract, and merge into luminous giants. " +
            "Brilliant supernovas scatter stellar fragments through colorful nebulas, enhanced by GPU bloom, " +
            "dynamic lighting, and subtle twinkling effects.",
    },
    {
        name: "Three-Body Problem",
        folder: "three-body-problem",
        tags: ["space", "physics", "3d", "interactive"],
        description:
            "Watch bodies trace stable orbits and chaotic flybys in a 3D gravity simulation. " +
            "Explore 14 presets with liquid orbital planes, tidal streamers, eclipse glints, and long-exposure trails.",
    },
    {
        name: "Topographic Contours",
        folder: "topographic-contours",
        tags: ["geometric", "nature"],
        description:
            "Fine contour lines trace an evolving landscape, " +
            "revealing flowing ridges and valleys.",
    },
    {
        name: "Velvet Vortices",
        folder: "velvet-vortices",
        tags: ["fabric", "interactive"],
        description:
            "Soft strokes follow wandering vortices like brushed velvet. " +
            "Move your pointer to comb the surface and leave a fading impression.",
    },
    {
        name: "Viscous Flow",
        folder: "viscous-flow",
        tags: ["fluids", "particles", "interactive", "3d"],
        description:
            "A stream of viscous liquid breaks into glossy droplets as it strikes a series of obstacles. " +
            "Move your pointer to divert the flow, click to splash, or drag to rotate the 3D view.",
    },
    {
        name: "Wave Field",
        folder: "wave-field",
        tags: ["abstract", "fluids"],
        description:
            "Gentle waves travel across a field of points, " +
            "creating a rolling landscape of light.",
    },
    {
        name: "Woven Time",
        folder: "woven-time",
        tags: ["fabric", "interactive"],
        description:
            "Interlaced threads carry different rhythms, " +
            "weaving a fabric that settles into harmony nearby.",
    },
    {
        name: "Zaxxon: Fortress Run",
        folder: "zaxxon",
        tags: ["games", "space", "3d", "interactive"],
        description:
            "Pilot a fighter through orbital fortresses and open-space encounters in classic isometric or orbitable 3D view. " +
            "Use the arrow keys to fly, Space to fire, S to shield, and A to toggle autopilot.",
    },
];
