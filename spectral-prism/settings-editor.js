import defaults from './settings.js?v=11.2';

// Context-sensitive help for every configuration leaf.
const parameterHelp = {
    "light.motion.enabled": "Enables independent emitter movement; off restores legacy positioning.",
    "light.motion.mode": "Selects the trajectory or targeting mode for this subsection.",
    "light.motion.referenceFrame": "World keeps motion independent of the camera; camera rotates the path with the view.",
    "light.motion.center": "Selects origin, geometric centroid or volume-weighted barycentre.",
    "light.motion.speed": "Motion rate; orbital and precession speeds are degrees per second, breathing is cycles per second.",
    "light.motion.radius": "Base orbit radius in scene units.",
    "light.motion.autoRadius": "Expands the orbit to accommodate the cluster.",
    "light.motion.radiusMultiplier": "Scales automatic radius relative to cluster extent.",
    "light.motion.axis": "Selects the orbital or precession axis.",
    "light.motion.inclination": "Tilts the orbit plane in degrees.",
    "light.motion.eccentricity": "Controls ellipse eccentricity.",
    "light.motion.phase": "Initial angular offset in degrees.",
    "light.motion.distribution": "Controls phase spacing and independent speed variation.",
    "light.motion.counterRotation": "Alternates orbital direction between emitters.",
    "light.motion.independentAxes": "Assigns different orbital axes to successive sources.",
    "light.motion.speedVariation": "Relative variation in independent source speeds.",
    "light.motion.radiusVariation": "Relative variation in orbital radius.",
    "light.motion.inclinationVariation": "Variation in orbital inclination in degrees.",
    "light.motion.targeting.mode": "Selects the trajectory or targeting mode for this subsection.",
    "light.motion.targeting.smoothing": "Smooths changes in beam direction.",
    "light.motion.targeting.trackingSpeed": "Controls how quickly the beam turns toward its target.",
    "light.motion.targeting.switchInterval": "Seconds between target changes.",
    "light.motion.targeting.prediction": "Extrapolates moving target positions using velocity.",
    "light.motion.targeting.predictionTime": "Seconds ahead to predict target position.",
    "light.motion.breathing.enabled": "Enables independent emitter movement; off restores legacy positioning.",
    "light.motion.breathing.amplitude": "Fractional radius oscillation.",
    "light.motion.breathing.speed": "Motion rate; orbital and precession speeds are degrees per second, breathing is cycles per second.",
    "light.motion.precession.enabled": "Enables independent emitter movement; off restores legacy positioning.",
    "light.motion.precession.speed": "Motion rate; orbital and precession speeds are degrees per second, breathing is cycles per second.",
    "light.motion.precession.axis": "Selects the orbital or precession axis.",
    "light.motion.visuals.showOrbit": "Displays a sampled trajectory guide.",
    "light.motion.visuals.orbitColor": "Colour of orbit and trail guides.",
    "light.motion.visuals.orbitOpacity": "Opacity of orbit guides.",
    "light.motion.visuals.trails": "Displays recent emitter positions.",
    "light.motion.visuals.trailLength": "Trail history in seconds.",
    "light.motion.visuals.trailOpacity": "Opacity of source trails.",
    "light.motion.visuals.showDirection": "Shows a short beam direction guide.",
    "light.motion.visuals.showTarget": "Marks the current target.",

    "editor.enabled": "Controls whether the settings panel starts open. The Settings button remains available.",
    "editor.mode": "Simple shows essential parameters; Advanced shows the complete settings interface.",
    "editor.hideInactiveParameters": "Hides settings belonging to disabled features when possible.",
    "simulation.mode": "Physical traces emitted rays; assisted aims emitters at prisms; choreographed uses scripted targeting.",
    "simulation.speed": "Scales simulation animation speed.",
    "simulation.wavelengths": "Number of sampled wavelengths in the optical spectrum; higher values improve detail but cost more CPU time.",
    "simulation.maxBounces": "Maximum optical interactions along a ray path.",
    "simulation.maxSegments": "Limits the total number of traced ray segments.",
    "simulation.minEnergy": "Stops tracing branches below this energy threshold.",
    "simulation.quality": "Controls the quality/performance trade-off for optical ray simulation.",
    "prisms.chamfer": "Bevels prism edges; larger values produce wider bevels.",
    "prisms.count": "Number of prism geometry and motion elements. Higher counts may increase processing cost.",
    "prisms.shape": "Selects the prism geometry; mixed uses multiple shapes.",
    "prisms.distribution": "Selects how prisms are arranged in space.",
    "prisms.size": "Controls the size of prism geometry and motion elements.",
    "prisms.variation": "Controls random variation in prism sizes.",
    "prisms.rotation": "Enables independent automatic prism rotation.",
    "prisms.rotationSpeed": "Controls how quickly prism geometry and motion rotates.",
    "prisms.randomAxes": "Assigns different rotation axes to individual prisms.",
    "prisms.drift": "Enables gentle movement away from initial prism positions.",
    "prisms.driftSpeed": "Controls the speed of prism drift.",
    "prisms.material": "Selects the optical material and its refractive properties.",
    "prisms.customIndex": "Sets the refractive index when the custom material is selected.",
    "prisms.dispersion": "Controls how strongly different wavelengths separate.",
    "prisms.roughness": "Higher values soften reflections; lower values produce sharper highlights.",
    "prisms.opacity": "Controls visibility of the prism surface material, separately from reflection opacity.",
    "prisms.spacing": "Scales the distance between prism positions independently of their size.",
    "prisms.clearance": "Adds a minimum gap between conservative collision bounding spheres.",
    "prisms.collisionPrevention": "Prevents bounding spheres from overlapping using positional separation.",
    "prisms.collisionResponse": "Soft gently separates prisms; rigid also applies approximate bounce and spin.",
    "prisms.restitution": "Controls rigid collision bounciness: 0 is inelastic, 1 is fully elastic in the ideal model.",
    "prisms.friction": "Controls approximate tangential momentum transfer during rigid impacts.",
    "prisms.linearDamping": "Gradually reduces rigid-body movement.",
    "prisms.initialVelocity": "Sets the initial speed assigned to prisms when created.",
    "prisms.cohesion": "Attracts moving prisms towards their original positions.",
    "prisms.boundaryRadius": "Distance from the scene centre at which soft containment pushes moving prisms inward.",
    "light.showSource": "Shows the decorative emitter geometry.",
    "light.sourceShape": "Selects the visible emitter shape.",
    "light.sourceSize": "Controls the size of the visible emitter.",
    "light.sourceColor": "Sets the colour of the visible emitter.",
    "light.count": "Number of light emitters elements. Higher counts may increase processing cost.",
    "light.type": "Selects the light spectrum or emitter behaviour.",
    "light.wavelength": "Sets monochromatic light wavelength in nanometres (380–780).",
    "light.intensity": "Adjusts the strength or brightness of light emitters. Higher values produce a stronger effect.",
    "light.width": "Controls the width of light emitters.",
    "light.tracking": "Allows emitters to track prism targets.",
    "light.pulse": "Enables pulsing emitter intensity.",
    "light.pulseSpeed": "Controls the rate of emitter pulses.",
    "optics.refraction": "Enables bending of rays at material interfaces.",
    "optics.chromatic": "Enables wavelength-dependent refraction and spectral separation.",
    "optics.fresnel": "Enables angle-dependent reflection and transmission of optical rays.",
    "optics.internalReflection": "Allows rays to reflect inside prisms, including total internal reflection.",
    "optics.absorption": "Controls attenuation of light as it travels through the material.",
    "view.perspective": "Switches between perspective and orthographic projection.",
    "view.rotationMode": "Free permits unrestricted camera rotation; orbit maintains an upright view; locked disables rotation.",
    "view.rotationSpeed": "Controls how quickly camera rotates.",
    "view.damping": "Smooths camera motion after input.",
    "view.dampingFactor": "Controls the amount of camera motion smoothing.",
    "view.orbitAxis": "Selects the axis for automatic camera orbit.",
    "view.orbit": "Enables automatic camera rotation.",
    "view.orbitSpeed": "Controls automatic camera orbit speed.",
    "view.zoom": "Changes the apparent magnification of the scene.",
    "view.tilt": "Sets the initial camera tilt in degrees.",
    "environment.background": "Sets the solid scene background colour.",
    "environment.floor": "Shows or hides the scene floor.",
    "environment.mirrors": "Enables optical boundary reflections; leave off to let rays escape.",
    "environment.fog": "Controls atmospheric fog density.",
    "environment.backgroundImage.enabled": "Turns visible background panorama on or off.",
    "environment.backgroundImage.source": "Selects the source of visible background panorama.",
    "environment.backgroundImage.file": "Selects an image from the environment manifest.",
    "environment.backgroundImage.projection": "Equirectangular wraps the image around the scene; flat displays it in screen space.",
    "environment.backgroundImage.intensity": "Adjusts the strength or brightness of visible background panorama. Higher values produce a stronger effect.",
    "environment.backgroundImage.opacity": "Controls visibility: 0 is transparent and 1 is fully opaque.",
    "environment.backgroundImage.blur": "Higher values soften image detail or reflections.",
    "environment.backgroundImage.saturation": "0 removes colour; 1 preserves original saturation; higher values increase colour intensity.",
    "environment.backgroundImage.contrast": "Adjusts the difference between dark and bright areas; 1 is neutral.",
    "environment.backgroundImage.rotationX": "Rotates the environment image around the X axis, in degrees.",
    "environment.backgroundImage.rotationY": "Rotates the environment image around the Y axis, in degrees.",
    "environment.backgroundImage.rotationZ": "Rotates the environment image around the Z axis, in degrees.",
    "environment.backgroundImage.syncRotation": "Legacy option for synchronizing background rotation; hidden in v11.",
    "environment.backgroundImage.animate": "Enables automatic environment image rotation.",
    "environment.backgroundImage.animationSpeed": "Controls automatic image rotation speed; negative values reverse direction.",
    "environment.backgroundImage.animationAxis": "Selects the axis around which the image rotates.",
    "environment.backgroundImage.vignette": "Darkens the edges of the background image.",
    "environment.backgroundImage.vignetteStrength": "Controls the amount of edge darkening.",
    "environment.backgroundImage.refractThroughPrisms": "Requests inclusion of the background in advanced transmission rendering.",
    "environment.backgroundImage.affectBloom": "Controls whether the background contributes directly to bloom.",
    "environment.backgroundImage.crossfade": "Enables smooth transitions between background images.",
    "environment.backgroundImage.crossfadeDuration": "Duration of background image transitions in seconds.",
    "environment.backgroundImage.blurAlgorithm": "Gaussian uses cached Canvas filtering; legacy uses five taps; none disables blur.",
    "environment.backgroundImage.blurResolution": "Maximum processing resolution for Gaussian background blur; higher values cost more memory.",
    "environmentalLighting.enabled": "Turns environmental lighting on or off.",
    "environmentalLighting.ambient.enabled": "Turns ambient lighting on or off.",
    "environmentalLighting.ambient.color": "Sets the colour of ambient lighting.",
    "environmentalLighting.ambient.intensity": "Adjusts the strength or brightness of ambient lighting. Higher values produce a stronger effect.",
    "environmentalLighting.ambient.hemisphere": "Uses sky and ground colours for ambient illumination.",
    "environmentalLighting.ambient.groundColor": "Sets the lower hemisphere lighting colour.",
    "environmentalLighting.specular.enabled": "Turns specular highlights on or off.",
    "environmentalLighting.specular.color": "Sets the colour of specular highlights.",
    "environmentalLighting.specular.intensity": "Adjusts the strength or brightness of specular highlights. Higher values produce a stronger effect.",
    "environmentalLighting.specular.roughness": "Higher values soften reflections; lower values produce sharper highlights.",
    "environmentalLighting.environment.enabled": "Turns scene environment on or off.",
    "environmentalLighting.environment.intensity": "Adjusts the strength or brightness of scene environment. Higher values produce a stronger effect.",
    "environmentalLighting.environment.rotation": "Rotates the procedural lighting environment horizontally.",
    "environmentalLighting.environment.style": "Selects the procedural lighting environment style.",
    "environmentalLighting.environment.verticalRotation": "Tilts the procedural lighting environment.",
    "environmentalLighting.environment.blur": "Higher values soften image detail or reflections.",
    "environmentalLighting.directional.enabled": "Turns directional lights on or off.",
    "environmentalLighting.directional.color": "Sets the colour of directional lights.",
    "environmentalLighting.directional.intensity": "Adjusts the strength or brightness of directional lights. Higher values produce a stronger effect.",
    "environmentalLighting.directional.azimuth": "Horizontal direction of directional illumination in degrees.",
    "environmentalLighting.directional.elevation": "Vertical angle of directional illumination in degrees.",
    "environmentalLighting.directional.count": "Number of directional lights elements. Higher counts may increase processing cost.",
    "environmentalLighting.directional.spread": "Angular spread between directional lights.",
    "environmentalLighting.point.enabled": "Turns point lights on or off.",
    "environmentalLighting.point.count": "Number of point lights elements. Higher counts may increase processing cost.",
    "environmentalLighting.point.intensity": "Adjusts the strength or brightness of point lights. Higher values produce a stronger effect.",
    "environmentalLighting.point.color": "Sets the colour of point lights.",
    "environmentalLighting.point.distance": "Controls light range or panel distance, depending on the section.",
    "environmentalLighting.point.decay": "Controls how rapidly point light intensity falls with distance.",
    "environmentalLighting.point.radius": "Controls the spatial extent of point lights.",
    "environmentalLighting.point.height": "Vertical position of point lights.",
    "environmentalLighting.point.colorVariation": "Allows individual lights to use varying colours.",
    "environmentalLighting.rim.enabled": "Turns rim lighting on or off.",
    "environmentalLighting.rim.color": "Sets the colour of rim lighting.",
    "environmentalLighting.rim.intensity": "Adjusts the strength or brightness of rim lighting. Higher values produce a stronger effect.",
    "environmentalLighting.rim.power": "Controls the angular concentration of rim highlights.",
    "environmentalLighting.rim.width": "Controls the width of rim lighting.",
    "environmentalLighting.animated.enabled": "Turns animated lights on or off.",
    "environmentalLighting.animated.count": "Number of animated lights elements. Higher counts may increase processing cost.",
    "environmentalLighting.animated.speed": "Controls the rate of animated lights animation or processing.",
    "environmentalLighting.animated.radius": "Controls the spatial extent of animated lights.",
    "environmentalLighting.animated.intensity": "Adjusts the strength or brightness of animated lights. Higher values produce a stronger effect.",
    "environmentalLighting.animated.colorVariation": "Allows individual lights to use varying colours.",
    "environmentalLighting.animated.axis": "Selects the axis of animated light motion.",
    "environmentalLighting.animated.pattern": "Selects orbital or oscillating light movement.",
    "environmentalLighting.animated.speedVariation": "Varies the movement speed of individual animated lights.",
    "environmentalLighting.spectral.enabled": "Turns spectral lights on or off.",
    "environmentalLighting.spectral.intensity": "Adjusts the strength or brightness of spectral lights. Higher values produce a stronger effect.",
    "environmentalLighting.spectral.radius": "Controls the spatial extent of spectral lights.",
    "environmentalLighting.spectral.count": "Number of spectral lights elements. Higher counts may increase processing cost.",
    "environmentalLighting.fresnel.enabled": "Turns Fresnel highlights on or off.",
    "environmentalLighting.fresnel.intensity": "Adjusts the strength or brightness of Fresnel highlights. Higher values produce a stronger effect.",
    "environmentalLighting.fresnel.color": "Sets the colour of Fresnel highlights.",
    "environmentalLighting.fresnel.falloff": "Controls how rapidly Fresnel highlights fade with viewing angle.",
    "environmentalLighting.masterIntensity": "Scales environmental lighting globally.",
    "environmentalLighting.exposure": "Adjusts image or lighting brightness before final display.",
    "environmentalLighting.preset": "Applies a predefined environmental lighting configuration.",
    "environmentalLighting.studioPanels.count": "Number of procedural studio panels elements. Higher counts may increase processing cost.",
    "environmentalLighting.studioPanels.size": "Controls the size of procedural studio panels elements.",
    "environmentalLighting.studioPanels.distance": "Controls light range or panel distance, depending on the section.",
    "environmentalLighting.studioPanels.brightness": "Controls procedural panel brightness.",
    "environmentalLighting.studioPanels.temperature": "Sets the approximate studio light colour temperature in kelvin.",
    "environmentalLighting.shadows.enabled": "Turns shadows on or off.",
    "environmentalLighting.shadows.resolution": "Requested shadow map resolution.",
    "environmentalLighting.shadows.softness": "Requested shadow edge softness.",
    "environmentalLighting.shadows.bias": "Offsets shadow depth comparisons to reduce self-shadowing artifacts.",
    "environmentalLighting.reflectionEnvironment.enabled": "Turns environment reflections on or off.",
    "environmentalLighting.reflectionEnvironment.source": "Selects image, procedural or no reflection environment.",
    "environmentalLighting.reflectionEnvironment.file": "Selects an image from the environment manifest.",
    "environmentalLighting.reflectionEnvironment.intensity": "Adjusts the strength or brightness of environment reflections. Higher values produce a stronger effect.",
    "environmentalLighting.reflectionEnvironment.exposure": "Adjusts image or lighting brightness before final display.",
    "environmentalLighting.reflectionEnvironment.saturation": "0 removes colour; 1 preserves original saturation; higher values increase colour intensity.",
    "environmentalLighting.reflectionEnvironment.contrast": "Adjusts the difference between dark and bright areas; 1 is neutral.",
    "environmentalLighting.reflectionEnvironment.rotationX": "Rotates the environment image around the X axis, in degrees.",
    "environmentalLighting.reflectionEnvironment.rotationY": "Rotates the environment image around the Y axis, in degrees.",
    "environmentalLighting.reflectionEnvironment.rotationZ": "Rotates the environment image around the Z axis, in degrees.",
    "environmentalLighting.reflectionEnvironment.blur": "Higher values soften image detail or reflections.",
    "environmentalLighting.reflectionEnvironment.animate": "Enables automatic environment image rotation.",
    "environmentalLighting.reflectionEnvironment.animationSpeed": "Controls automatic image rotation speed; negative values reverse direction.",
    "environmentalLighting.reflectionEnvironment.animationAxis": "Selects the axis around which the image rotates.",
    "environmentalLighting.reflectionEnvironment.affectPrisms": "Controls whether the environment reflection is applied to prisms.",
    "environmentalLighting.reflectionEnvironment.affectLightSources": "Controls whether the environment reflection is applied to emitter geometry.",
    "environmentalLighting.reflectionEnvironment.affectFloor": "Controls whether the environment reflection is applied to the floor.",
    "environmentalLighting.reflectionEnvironment.reflectionOnly": "Keeps the reflection image separate from the visible scene background.",
    "environmentalLighting.reflectionEnvironment.fallback": "Selects the fallback when the reflection image cannot be loaded.",
    "environmentalLighting.reflectionEnvironment.maxResolution": "Limits reflection image resolution to reduce GPU memory use.",
    "environmentalLighting.reflectionEnvironment.independentLayer": "Enables the separate reflection surface layer.",
    "environmentalLighting.reflectionEnvironment.reflectionOpacity": "Controls visibility of the independent reflection layer.",
    "environmentalLighting.reflectionEnvironment.reflectionStrength": "Scales brightness of the independent reflection layer.",
    "environmentalLighting.reflectionEnvironment.reflectionRoughness": "Controls softness of the independent reflection layer.",
    "environmentalLighting.reflectionEnvironment.fresnelModulation": "Varies reflection intensity according to viewing angle.",
    "environmentalLighting.reflectionEnvironment.fresnelPower": "Controls the angular falloff of Fresnel reflection modulation.",
    "environmentalLighting.reflectionEnvironment.minReflectivity": "Lower bound for reflection modulation.",
    "environmentalLighting.reflectionEnvironment.maxReflectivity": "Upper bound for reflection modulation.",
    "environmentalLighting.reflectionEnvironment.tint": "Applies a colour tint to environment reflections.",
    "environmentalLighting.reflectionEnvironment.frontFaces": "Includes front-facing surfaces in the reflection layer.",
    "environmentalLighting.reflectionEnvironment.backFaces": "Includes back-facing surfaces in the reflection layer.",
    "environmentalLighting.reflectionEnvironment.chamferReflections": "Enables reflection highlights on bevelled edges.",
    "environmentalLighting.reflectionEnvironment.chamferBoost": "Scales reflection highlights on bevelled edges.",
    "environmentalLighting.reflectionEnvironment.mirrorDiagnostic": "Uses a mirror-like diagnostic appearance to inspect reflections.",
    "environmentalLighting.reflectionEnvironment.debugLogging": "Enables reflection loading diagnostics in the browser console.",
    "environmentalLighting.reflectionEnvironment.autoRetry": "Allows automatic retry of failed reflection loading.",
    "environmentalLighting.reflectionEnvironment.showPreview": "Displays the selected reflection panorama preview.",
    "bloom.enabled": "Turns bloom on or off.",
    "bloom.strength": "Adjusts the magnitude of bloom.",
    "bloom.radius": "Controls the spread of the bloom glow.",
    "bloom.threshold": "Minimum brightness required to contribute to bloom.",
    "effects.halo": "Enables decorative glow around beams.",
    "effects.haloStrength": "Controls beam halo brightness.",
    "effects.dust": "Enables atmospheric dust particles.",
    "effects.dustCount": "Number of dust particles; higher values increase rendering cost.",
    "effects.impactGlow": "Shows glow at optical ray intersections, not physical collisions.",
    "effects.impactStrength": "Controls brightness of optical intersection glow.",
    "effects.trails": "Enables fading optical trails.",
    "effects.trailLength": "Controls how long trails persist.",
    "effects.trailOpacity": "Controls visibility of fading trails.",
    "effects.iridescence": "Enables decorative angle-dependent spectral colour effects.",
    "effects.caustics": "Enables approximate decorative caustic effects.",
    "effects.internalLight": "Shows optical rays travelling inside prisms.",
    "effects.pulses": "Enables decorative travelling light pulses.",
    "effects.flare": "Requests decorative flare effects.",
    "controls.enabled": "Turns interaction controls on or off.",
    "controls.dragPrisms": "Allows manual prism dragging using the existing interaction controls.",
    "controls.showStats": "Displays simulation performance statistics.",
    "edges.enabled": "Turns prism outlines on or off.",
    "edges.color": "Sets the colour of prism outlines.",
    "edges.opacity": "Controls visibility: 0 is transparent and 1 is fully opaque.",
    "edges.thickness": "Controls the width of prism outline lines.",
    "edges.glow": "Enables glow around prism outlines.",
    "edges.glowIntensity": "Controls outline glow brightness.",
    "edges.showChamferEdges": "Includes bevel edges in outlines.",
    "edges.showHiddenEdges": "Allows outlines behind other surfaces to be shown.",
    "edges.colorMode": "Selects fixed, spectral, iridescent or material-based outline colours.",
    "transmission.enabled": "Turns visual transmission on or off.",
    "transmission.mode": "Selects classic, physical or advanced visual refraction. Advanced uses additional scene capture.",
    "transmission.intensity": "Adjusts the strength or brightness of visual transmission. Higher values produce a stronger effect.",
    "transmission.thickness": "Controls the apparent optical thickness used for visual refraction.",
    "transmission.useMaterialIOR": "Uses the selected optical material refractive index for transmission.",
    "transmission.ior": "Sets the custom transmission refractive index.",
    "transmission.chromaticAberration": "Enables colour separation in visual transmission.",
    "transmission.dispersion": "Controls how strongly different wavelengths separate.",
    "transmission.roughness": "Higher values soften reflections; lower values produce sharper highlights.",
    "transmission.absorption": "Controls attenuation of light as it travels through the material.",
    "transmission.tint": "Applies a colour tint to visual transmission.",
    "transmission.multiLayer": "Requests multiple layers of visual refraction.",
    "transmission.maxLayers": "Limits the number of transmission layers.",
    "transmission.refractPrisms": "Includes other prisms in advanced transmission rendering.",
    "transmission.refractBeams": "Includes light beams in advanced transmission rendering.",
    "transmission.refractDust": "Includes dust particles in advanced transmission rendering.",
    "transmission.resolutionScale": "Scales transmission render resolution; lower values improve performance.",
    "transmission.quality": "Controls the quality/performance trade-off for visual transmission.",
    "environmentMaps.linkImages": "Uses the background image for reflections too. Other image parameters remain independent."
};

const copy = x => JSON.parse(JSON.stringify(x));
const choices = { modeEditor:["simple","advanced"], collisionResponse:["soft","rigid"], blurAlgorithm:["gaussian","none","legacy"],
    rotationMode: ["free", "orbit", "locked"], orbitAxis: ["x", "y", "z"],
    source:["procedural","image","none"], fallback:["procedural","none"], animationAxis:["x","y","z"],
    colorMode: ['fixed','spectral','iridescent','material'], axis:['x','y','z'], pattern:['orbit','oscillate'],
    preset:['Dark Side','Soft Studio','Hard Studio','Neon','Laboratory','Cinematic','Cosmic','Rainbow','High Contrast','Custom'],
    style: ['studio', 'strip-lights', 'laboratory', 'neon', 'cosmic', 'dark', 'rainbow'],
    sourceShape: ['laser', 'spotlight', 'orb', 'panel'],
    mode: ['physical', 'assisted', 'choreographed'], quality: ['auto', 'low', 'high'], shape: ['triangular', 'cube', 'tetrahedron', 'sphere', 'diamond', 'hexagonal', 'mixed'], distribution: ['cluster', 'grid', 'sphere', 'random'], material: ['crown', 'flint', 'quartz', 'diamond', 'custom'], type: ['white', 'mono', 'array', 'point', 'rotating', 'pulsed', 'pointer']
};
const ranges = { spacing:[.5,3,.05],clearance:[0,2,.05],restitution:[0,1,.05],friction:[0,1,.05],linearDamping:[0,1,.01],initialVelocity:[0,3,.05],cohesion:[0,2,.05],boundaryRadius:[5,40,.5],blurResolution:[256,2048,256],
    thickness:[.5,8,.1], glowIntensity:[0,2,.05], masterIntensity:[0,3,.05], exposure:[.1,3,.05], verticalRotation:[-180,180,1], blur:[0,.5,.01], brightness:[0,10,.1], temperature:[2000,10000,100], spread:[0,180,1], height:[-15,15,.1], speedVariation:[0,2,.05], falloff:[.5,10,.1], resolution:[512,2048,512], softness:[0,8,.1], bias:[-.01,.01,.0001],
    chamfer: [0, .35, .01], sourceSize: [.2, 3, .05],
    speed: [0, 4, .05], wavelengths: [4, 96, 1], maxBounces: [1, 16, 1], maxSegments: [100, 24000, 100], minEnergy: [.001, .1, .001], count: [1, 50, 1], size: [.2, 3, .05], variation: [0, 1, .05], rotationSpeed: [0, 90, 1], driftSpeed: [0, 2, .05], customIndex: [1, 3, .01], dispersion: [0, 5, .05], roughness: [0, 1, .01], opacity: [0, 1, .01], wavelength: [380, 780, 1], intensity: [0, 8, .1], width: [.005, .15, .005], pulseSpeed: [.1, 10, .1], absorption: [0, .5, .005], orbitSpeed: [0, 30, .5], zoom: [.3, 4, .05], tilt: [-80, 80, 1], fog: [0, .1, .001], strength: [0, 4, .05], radius: [0, 1, .01], threshold: [0, 2, .05], haloStrength: [0, 1, .01], dustCount: [0, 5000, 50], impactStrength: [0, 3, .05], trailLength: [.1, 3, .1], trailOpacity: [0, 1, .05]
};
const descriptions = {
    edges: "Independent wide-line outlines and glow.",
    environmentalLighting: 'Independent scene illumination and surface reflections.', simulation: 'Ray budget, optical interaction depth and animation speed.', prisms: 'Geometry, material and independent motion.', light: 'Emitter spectrum, targeting and beam appearance.', optics: 'Physical interface behaviour and energy loss.', view: 'Camera projection and automatic orbit.', environment: 'Background and optical boundaries.', bloom: 'HDR glow post-processing.', effects: 'Atmospheric and artistic rendering layers.', controls: 'Interaction and diagnostics.', editor: 'Settings panel visibility.'
};
const presets = {
    'Dark Side': {
        prisms: {
            count: 1, rotation: false, drift: false
        }, light: {
            count: 1
        }, view: {
            orbit: false
        }, effects: {
            dust: false, trails: false
        }, simulation: {
            mode: 'physical'
        }
    },
    'Spectral Ballet': {
        prisms: {
            count: 3, rotationSpeed: 5
        }
    },
    'Crystal Constellation': {},
    'Diamond Fire': {
        prisms: {
            count: 5, shape: 'diamond', material: 'diamond'
        }
    },
    'Optical Laboratory': {
        simulation: {
            mode: 'physical'
        }, prisms: {
            count: 6, dispersion: 1
        }, effects: {
            halo: false, trails: false
        }
    },
    'Infinite Echoes': {
        prisms: {
            count: 8
        }, environment: {
            mirrors: false
        }
    },
    'Reverse Spectrum': {
        prisms: {
            count: 2, rotation: false, drift: false
        }, light: {
            count: 1
        }
    },
    'Spectral Storm': {
        prisms: {
            count: 25, rotationSpeed: 30
        }, light: {
            count: 4
        }
    },
    'Chromatic Galaxy': {
        prisms: {
            count: 40, distribution: 'sphere'
        }, simulation: {
            wavelengths: 24
        }
    },
    'Cathedral of Light': {
        prisms: {
            count: 16, distribution: 'grid'
        }, environment: {
            floor: true
        }, effects: {
            halo: true
        }
    },
    'Quantum Optics': {
        effects: {
            pulses: true, internalLight: true
        }, light: {
            pulse: true
        }
    },
    'Cinematic Spectrum': {
        effects: {
            flare: true, iridescence: true
        }, environment: {
            floor: true
        }
    }
};
// Environmental reflection configuration for each preset.
const reflectionFiles = [
    'none', 'sunset', 'studio', 'studio', 'studio', 'neon',
    'none', 'neon', 'neon', 'studio', 'neon', 'sunset'
];
const reflectionIntensities = [1.5, 1.2, 1.5, 2.0, 0.8, 1.5, 1.5, 2.0, 1.2, 1.8, 1.5, 1.5];
const reflectionOpacities = [0.65, 0.45, 0.65, 0.80, 0.30, 0.65, 0.65, 0.75, 0.50, 0.65, 0.55, 0.70];
const animatedPresets = [5, 7, 8, 10, 11];
const animationSpeeds = {5: 2, 7: 8, 8: 1, 10: 4, 11: 0.5};

Object.values(presets).forEach((preset, i) => {
    const file = reflectionFiles[i];
    preset.edges = { ...preset.edges, enabled: false };
    const panoramas=['studio','sunset','studio','crystal','studio','neon','studio','neon','cosmic','crystal','neon','sunset'];
    const modes=['stationary','elliptical','circular','spherical','stationary','figure8','stationary','lissajous','spherical','pendulum','spiral','elliptical'];
    const panorama=panoramas[i]+'.png';
    preset.environment = { ...preset.environment, mirrors: false, backgroundImage:{enabled:file!=='none',file:panorama,intensity:.45,blur:.12} };
    preset.environmentMaps={linkImages:true};
    preset.light={...preset.light,motion:{enabled:true,mode:modes[i],speed:[0,5,8,7,0,8,0,18,6,5,10,4][i],distribution:i===7?'independent':'even',counterRotation:i===7}};
    preset.environmentalLighting = {
        ...preset.environmentalLighting,
        reflectionEnvironment: {
            enabled: file !== 'none',
            source: 'image',
            file: panorama,
            intensity: reflectionIntensities[i],
            reflectionOpacity: reflectionOpacities[i],
            animate: animatedPresets.includes(i),
            animationSpeed: animationSpeeds[i] ?? 2
        }
    };
});

presets['Lissajous Constellation']={light:{count:3,motion:{enabled:true,mode:'lissajous',speed:8,radius:12,inclination:25,distribution:'clustered'}},environment:{mirrors:false,backgroundImage:{enabled:true,file:'cosmic.png',intensity:.45}},environmentMaps:{linkImages:true},environmentalLighting:{reflectionEnvironment:{enabled:true,source:'image',file:'cosmic.png'}},edges:{enabled:false}};
// Inherit the current defaults, but explicitly disable mirrors and edges.
const defaultPreset = copy(defaults);
defaultPreset.environment.mirrors = false;
defaultPreset.edges.enabled = false;
const orderedPresets = { Default: defaultPreset, ...presets };
const merge = (a, b) => { for (const k of Object.keys(a)) {
    if (b && Object.hasOwn(b, k)) {
        if (typeof a[k] === 'object')
            merge(a[k], b[k]);
        else if (typeof a[k] === typeof b[k])
            a[k] = b[k];
    }
} return a; };
export function mountSettings(config, onChange) {
    let catalog = [];
    fetch("./environments/environments.json").then(r=>r.ok?r.json():[]).then(items=>{ catalog=Array.isArray(items)?items:[]; build(); }).catch(()=>{});
    const panel = document.createElement('aside');
    panel.id = 'settings';
    document.body.append(panel);
    const toggle = document.createElement('button');
    toggle.id = 'settingsToggle';
    toggle.textContent = 'Settings';
    document.body.append(toggle);
    toggle.onclick = () => { panel.hidden = !panel.hidden; };
    panel.hidden = !config.editor.enabled;
    const label = k => k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
    let selectedPreset = 'Default';
    let searchQuery = '';
    const expanded = new Map();
    // One floating, non-blocking help popup, outside the scrolling settings panel.
    const help = document.createElement('div');
    help.id = 'parameterHelp';
    help.setAttribute('role', 'tooltip');
    help.hidden = true;
    help.style.cssText = 'position:fixed;z-index:2147483647;max-width:min(320px,calc(100vw - 24px));box-sizing:border-box;padding:12px 14px;border:1px solid #526079;border-radius:8px;background:#141a29;color:#e8eefb;box-shadow:0 8px 30px #0009;font:13px/1.5 system-ui,sans-serif;pointer-events:none;overflow-wrap:anywhere';
    document.body.append(help);
    let helpOwner = null, helpTimer;
    function hideHelp() {
        clearTimeout(helpTimer);
        if (helpOwner) helpOwner.querySelectorAll('input,select').forEach(el => el.removeAttribute('aria-describedby'));
        helpOwner = null; help.hidden = true;
    }
    function showHelp(row, path, title, immediate = false) {
        hideHelp(); helpOwner = row;
        const open = () => {
            if (!row.isConnected || panel.hidden || helpOwner !== row) return;
            const heading = document.createElement('strong'); heading.textContent = title;
            heading.style.display = 'block'; heading.style.marginBottom = '5px';
            const body = document.createElement('div'); body.textContent = parameterHelp[path];
            help.replaceChildren(heading, body);
            const input = row.querySelector('input[type=range]');
            if (input) {
                const range = document.createElement('div');
                range.style.cssText = 'margin-top:7px;color:#aab8cf;font-size:12px';
                range.textContent = `Range: ${input.min} – ${input.max} · Step: ${input.step}`;
                help.append(range);
            }
            help.hidden = false;
            const r = row.getBoundingClientRect(), h = help.getBoundingClientRect(), margin = 10;
            let x = r.left - h.width - margin;
            if (x < margin) x = r.right + margin;
            if (x + h.width > innerWidth - margin) x = Math.max(margin, innerWidth - h.width - margin);
            let y = r.top;
            if (x < r.right && x + h.width > r.left) y = r.bottom + margin + h.height < innerHeight ? r.bottom + margin : r.top - h.height - margin;
            help.style.left = `${x}px`;
            help.style.top = `${Math.max(margin, Math.min(y, innerHeight - h.height - margin))}px`;
            row.querySelectorAll('input,select').forEach(el => el.setAttribute('aria-describedby', help.id));
        };
        if (immediate) open(); else helpTimer = setTimeout(open, 450);
    }
    panel.addEventListener('scroll', hideHelp, true);
    window.addEventListener('resize', hideHelp);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hideHelp(); });
    document.addEventListener('pointerdown', e => { if (!helpOwner?.contains(e.target)) hideHelp(); });
    toggle.addEventListener('click', hideHelp);


    function apply(data, presetName = '') {
        selectedPreset = presetName;
        Object.assign(config, merge(copy(defaults), data));
        if(!data.environmentMaps && data.environmentalLighting?.reflectionEnvironment?.file)config.environment.backgroundImage.file=data.environmentalLighting.reflectionEnvironment.file;
        build();
        onChange('*');
    }
    function build() {
        hideHelp();
        panel.replaceChildren();
        const h = document.createElement('h2');
        h.textContent = 'Spectral Prism';
        panel.append(h);
        const search = document.createElement('input');
        search.placeholder = 'Search settings';
        search.type = 'text';
        search.setAttribute('aria-label', 'Search settings');
        search.value = searchQuery;
        const searchBar = document.createElement('div');
        searchBar.className = 'settings-search';
        const clearSearch = document.createElement('button');
        clearSearch.type = 'button';
        clearSearch.textContent = '×';
        clearSearch.title = 'Clear search';
        clearSearch.setAttribute('aria-label', 'Clear search');
        searchBar.append(search, clearSearch);
        panel.append(searchBar);
        const mode=document.createElement('select');for(const v of ['simple','advanced'])mode.append(new Option(label(v),v));mode.value=config.editor.mode;mode.onchange=()=>{config.editor.mode=mode.value;filterSettings();};panel.append(mode);
        const preset = document.createElement('select');
        preset.append(new Option('Choose preset', ''));
        Object.keys(orderedPresets).forEach(k => preset.append(new Option(k, k)));
        preset.value = selectedPreset;
        preset.onchange = () => {
            selectedPreset = preset.value;
            if (selectedPreset) {
                apply(orderedPresets[selectedPreset], selectedPreset);
            }
        };
        panel.append(preset);
        parameterHelp['ui.preset'] = 'Loads a built-in configuration. Applying a preset replaces current settings.';
        parameterHelp['ui.search'] = 'Searches parameter names and sections, including Advanced parameters.';
        for (const [el, path, title] of [[mode,'editor.mode','Settings mode'],[preset,'ui.preset','Preset'],[search,'ui.search','Search settings']]) {
            el.addEventListener('pointerenter', e => { if(e.pointerType !== 'touch') showHelp(el,path,title); });
            el.addEventListener('pointerleave', () => { if(helpOwner === el) hideHelp(); });
            el.addEventListener('focus', () => showHelp(el,path,title));
            el.addEventListener('blur', () => { if(helpOwner === el) hideHelp(); });
        }
        const sections = [];
        const display={...config,environment:{...config.environment},environmentalLighting:{...config.environmentalLighting}};
        delete display.environment.backgroundImage;delete display.environmentalLighting.reflectionEnvironment;
        display.environmentMaps={...config.environmentMaps,backgroundImage:config.environment.backgroundImage,reflectionEnvironment:config.environmentalLighting.reflectionEnvironment};
        for (const [group, values] of Object.entries(display)) {
            const d = document.createElement('details');
            d.open = expanded.get(group) ?? ['simulation', 'prisms', 'bloom'].includes(group);
            d.dataset.group = group;
            expanded.set(group, d.open);
            d.addEventListener('toggle', () => {
                if (!searchQuery.trim() && d.isConnected) {
                    expanded.set(group, d.open);
                }
            });
            const s = document.createElement('summary');
            s.textContent = label(group);
            s.title = descriptions[group];
            d.append(s);
            sections.push(d);
            panel.append(d);
            function addRows(values, parent, path) {
            if(path[0]==='environmentMaps' && path[1]==='backgroundImage')path=['environment','backgroundImage'];
            if(path[0]==='environmentMaps' && path[1]==='reflectionEnvironment')path=['environmentalLighting','reflectionEnvironment'];
            if(path.length===1)values=path[0]==='environmentMaps'?values:config[path[0]];
            for (const [key, value] of Object.entries(values)) {
                if(path.length===1 && ((path[0]==='environment'&&key==='backgroundImage')||(path[0]==='environmentalLighting'&&key==='reflectionEnvironment')))continue;
                if(path.includes('backgroundImage')&&['source','syncRotation'].includes(key))continue;
                if(path.includes('reflectionEnvironment')&&config.environmentMaps.linkImages&&['file','source'].includes(key))continue;
                if (value && typeof value === 'object') {
                    const sub = document.createElement('details');
                    const heading = document.createElement('summary');
                    heading.textContent = label(key);
                    sub.append(heading);
                    sub.dataset.group = [...path, key].join('.');
                    sub.open = expanded.get(sub.dataset.group) ?? false;
                    expanded.set(sub.dataset.group, sub.open);
                    sub.addEventListener('toggle', () => {
                        if (!searchQuery.trim() && sub.isConnected) expanded.set(sub.dataset.group, sub.open);
                    });
                    parent.append(sub);
                    addRows(value, sub, [...path, key]);
                    if(key==='reflectionEnvironment') {
                        const status=document.createElement('div'); status.className='reflection-status';
                        const preview=document.createElement('img'); preview.style.cssText='width:100%;border-radius:4px;display:none'; preview.alt='Selected environment panorama';
                        const retry=document.createElement('button'); retry.textContent='Retry environment'; retry.onclick=()=>window.retryReflection?.();
                        sub.append(status,preview,retry);
                        const refresh=()=>{ if(!status.isConnected)return; const st=window.reflectionStatus||{}; status.textContent=`Texture: ${st.state||'idle'} | Active: ${st.active||'none'} | Attempts: ${st.attempts||0}${st.error?' | '+st.error:''}`; const file=config.environmentMaps.linkImages?config.environment.backgroundImage.file:config.environmentalLighting.reflectionEnvironment.file; const show=config.environmentalLighting.reflectionEnvironment.showPreview && /\.(webp|png|jpe?g)$/i.test(file); preview.style.display=show?'block':'none'; if(show && preview.dataset.file!==file){preview.dataset.file=file;preview.src='./environments/'+encodeURIComponent(file);} setTimeout(refresh,500); }; refresh();
                    }
                    continue;
                }
                const row = document.createElement('label');
                row.className = 'setting';
                row.dataset.simple=String((path[0]==='light'&&path[1]==='motion'&&['mode','radius','autoRadius','axis','inclination','distribution'].includes(key))||['enabled','count','shape','size','spacing','clearance','collisionPrevention','collisionResponse','restitution','material','rotation','rotationSpeed','drift','opacity','speed','type','intensity','width','showSource','refraction','chromatic','perspective','rotationMode','zoom','orbit','orbitSpeed','background','floor','fog','linkImages','file','blur','strength','halo','dust','trails','iridescence','caustics','dragPrisms'].includes(key));
                row.dataset.search = (path.map(label).join(' ') + ' ' + key + ' ' + label(key)).toLowerCase();
                const name = document.createElement('span');
                name.textContent = label(key);
                row.append(name);
                let input;
                if (key === "file" && (path.includes("reflectionEnvironment") || path.includes("backgroundImage"))) {
                    input = document.createElement("select");
                    input.append(new Option("Select panorama", ""));
                    for (const item of catalog) if (typeof item.file === "string" && typeof item.name === "string") input.append(new Option(item.name,item.file));
                    if (value && !catalog.some(x=>x.file===value)) input.append(new Option(value+" (missing)",value));
                } else if (path.includes('backgroundImage') && ['source','projection'].includes(key)) {
                    input = document.createElement('select');
                    (key === 'source' ? ['reflection','independent'] : ['equirectangular','flat']).forEach(v => input.append(new Option(label(v),v)));
                } else if (path[0] === "transmission" && key === "mode") {
                    input = document.createElement("select");
                    ["classic", "physical", "advanced"].forEach(v => input.append(new Option(label(v), v)));
                } else if (path[0]==='light' && path[1]==='motion' && ({mode:true,referenceFrame:true,center:true,distribution:true})[key]) {
                    input=document.createElement('select');
                    const opts=key==='mode'?(path.includes('targeting')?['center','barycenter','nearest','assigned','random','roundRobin','fixed','sweep','maximum']:['camera','stationary','circular','elliptical','spherical','figure8','spiral','pendulum','random','lissajous']):key==='referenceFrame'?['world','camera']:key==='center'?['origin','centroid','barycenter']:['even','independent','clustered'];
                    opts.forEach(v=>input.append(new Option(label(v),v)));
                } else if (choices[key]) {
                    input = document.createElement('select');
                    choices[key].forEach(v => input.append(new Option(label(v), v)));
                }
                else {
                    input = document.createElement('input');
                    input.type = typeof value === 'boolean' ? 'checkbox' : typeof value === 'number' ? 'range' : /^#[0-9a-f]{6}$/i.test(value) ? 'color' : 'text';
                    if (input.type === 'range') {
                        const specific = path.join('.') === 'environmentalLighting.rim' && key === 'width' ? [.01,1,.01] : path.join('.') === 'environmentalLighting.directional' && key === 'count' ? [1,4,1] : path.join('.') === 'environmentalLighting.studioPanels' && key === 'count' ? [1,32,1] : null;
                        const special = group === 'environmentalLighting' ? {count:[1,8,1], radius:[.1,25,.1], rotation:[0,360,1], azimuth:[-180,180,1], elevation:[-90,90,1], distance:[1,50,1], decay:[0,2,.1], power:[.5,8,.1]}[key] : null;
                        const reflectionRange = path.includes("reflectionEnvironment") ? {reflectionOpacity:[0,1,.01],reflectionStrength:[0,8,.05],reflectionRoughness:[0,1,.01],fresnelPower:[.1,10,.1],minReflectivity:[0,1,.01],maxReflectivity:[0,1,.01],chamferBoost:[0,4,.05],rotationX:[-180,180,1],rotationY:[-180,180,1],rotationZ:[-180,180,1],animationSpeed:[-30,30,.5],maxResolution:[256,2048,256],saturation:[0,2,.05],contrast:[0,2,.05],blur:[0,1,.01]}[key] : null;
                        const transmissionRange = path[0] === "transmission" ? {intensity:[0,2,.05],thickness:[0,4,.05],ior:[1,2.5,.01],dispersion:[0,.2,.005],roughness:[0,1,.01],absorption:[0,1,.005],maxLayers:[1,4,1],resolutionScale:[.25,1,.05]}[key] : null;
                        const backgroundRange = path.includes("backgroundImage") ? {intensity:[0,2,.01],opacity:[0,1,.01],blur:[0,1,.01],saturation:[0,2,.01],contrast:[0,2,.01],rotationX:[-180,180,1],rotationY:[-180,180,1],rotationZ:[-180,180,1],animationSpeed:[-30,30,.1],vignetteStrength:[0,1,.01],crossfadeDuration:[0,5,.1]}[key] : null;
                        const viewRange = group === "view" ? {rotationSpeed:[.1,5,.05],dampingFactor:[.01,1,.01]}[key] : null;
                        const motionRange=path[0]==='light'&&path[1]==='motion'?{speed:path.includes('breathing')?[0,2,.05]:[-60,60,.5],radius:[1,60,.5],radiusMultiplier:[1,4,.05],inclination:[-90,90,1],eccentricity:[0,.95,.05],phase:[0,360,1],speedVariation:[0,.9,.05],radiusVariation:[0,.9,.05],inclinationVariation:[0,90,1],trackingSpeed:[.1,20,.1],switchInterval:[.1,60,.1],predictionTime:[0,5,.1],amplitude:[0,.9,.05],orbitOpacity:[0,1,.05],trailLength:[.1,15,.1]}[key]:null;
                        const r = motionRange || viewRange || backgroundRange || transmissionRange || reflectionRange || specific || special || (group === 'light' && key === 'count' ? [1, 8, 1] : ranges[key] || [0, 10, .1]);
                        [input.min, input.max, input.step] = r;
                    }
                }
                if (input.type === 'checkbox')
                    input.checked = value;
                else
                    input.value = value;
                const numeric = input.type === 'range';
                const out = document.createElement(numeric ? 'input' : 'small');
                if (numeric) {
                    out.type = 'number'; out.className = 'numeric-value';
                    out.min = input.min; out.max = input.max; out.step = input.step;
                    out.value = value; out.setAttribute('aria-label', label(key) + ' numeric value');
                    const commit = () => {
                        if (out.value === '' || !Number.isFinite(out.valueAsNumber)) return;
                        input.value = Math.max(Number(input.min), Math.min(Number(input.max), out.valueAsNumber));
                        input.oninput();
                    };
                    out.oninput = () => { if (out.validity.valid && out.value !== '') commit(); };
                    out.onchange = () => { commit(); out.value = values[key]; };
                    out.onkeydown = e => { if (e.key === 'Enter') { commit(); out.blur(); } };
                }
                input.oninput = () => { const v = input.type === 'checkbox' ? input.checked : typeof value === 'number' ? Number(input.value) : input.value; values[key] = v;
                    if(key==='linkImages'&&path[0]==='environmentMaps'){config.environmentMaps.linkImages=v;build();onChange('environmentMaps.linkImages');return;}
                    if(key==='enabled'&&config.editor.hideInactiveParameters)filterSettings();
                    if (path.includes('backgroundImage') && key === 'file' && v) { values.source = 'independent'; build(); onChange([...path,key].join('.')); return; }
                    if (path.includes("reflectionEnvironment") && key === "file" && v) { values.source = "image"; build(); onChange([...path,key].join(".")); return; }
                    if (group === 'environmentalLighting' && key === 'preset' && v !== 'Custom') {
                        const styles = {'Dark Side':['dark',.15,.1], 'Soft Studio':['studio',.8,.25], 'Hard Studio':['strip-lights',1.2,.03], Neon:['neon',1,.08], Laboratory:['laboratory',.8,.12], Cinematic:['studio',1.3,.05], Cosmic:['cosmic',.6,.08], Rainbow:['rainbow',1,.1], 'High Contrast':['strip-lights',1.5,.02]};
                        const [style,intensity,roughness] = styles[v];
                        const l = config.environmentalLighting;
                        Object.assign(l, copy(defaults.environmentalLighting), {preset:v});
                        Object.assign(l.environment,{style,intensity});
                        l.specular.roughness = roughness;
                        l.ambient.intensity = v === 'Dark Side' ? .03 : .15;
                        build(); onChange('environmentalLighting.preset'); return;
                    }
                    if (group === 'environmentalLighting' && key !== 'preset') {
                        config.environmentalLighting.preset = 'Custom';
                        const selector = panel.querySelector('[data-search="environmental lighting preset preset"] select');
                        if (selector) selector.value = 'Custom';
                    }
                    if (numeric) out.value = v; onChange([...path, key].join('.')); };
                row.append(input, out);
                const helpPath = [...path,key].join('.');
                row.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') showHelp(row, helpPath, label(key)); });
                row.addEventListener('pointerleave', () => { if (helpOwner === row) hideHelp(); });
                row.addEventListener('focusin', () => showHelp(row, helpPath, label(key)));
                row.addEventListener('focusout', e => { if (!row.contains(e.relatedTarget) && helpOwner === row) hideHelp(); });
                name.style.cursor = 'help';
                name.style.textDecoration = 'underline dotted #77849b';
                name.style.textUnderlineOffset = '3px';
                name.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { e.preventDefault(); showHelp(row, helpPath, label(key), true); } });
                name.addEventListener('click', e => { e.preventDefault(); });
                parent.append(row);
            }
            }
            addRows(values, d, [group]);
        }
        function filterSettings() {
            hideHelp();
            searchQuery = search.value;
            const q = searchQuery.trim().toLowerCase();
            clearSearch.disabled = !searchQuery;
            for (const d of sections) {
                let matches = 0;
                for (const row of d.querySelectorAll('.setting')) {
                    row.hidden = !row.dataset.search.includes(q) || (!q && config.editor.mode==='simple' && row.dataset.simple!=='true');
                    if (!row.hidden) matches++;
                }
                for (const sub of d.querySelectorAll('details')) {
                    const visible = [...sub.querySelectorAll('.setting')].some(row => !row.hidden);
                    sub.hidden = !visible;
                    sub.open = q ? visible : expanded.get(sub.dataset.group);
                }
                d.hidden = matches === 0;
                d.open = q ? matches > 0 : expanded.get(d.dataset.group);
            }
        }
        search.oninput = filterSettings;
        clearSearch.onclick = () => {
            search.value = '';
            filterSettings();
            search.focus();
        };
        filterSettings();
        const area = document.createElement('textarea');
        area.rows = 8;
        area.hidden = true;
        const buttons = document.createElement('div');
        buttons.className = 'buttons';
        for (const [name, fn] of [['Reset camera', () => onChange('view.resetCamera')], ['Reset', () => apply({})], ['Show JSON', () => { area.hidden = !area.hidden; area.value = JSON.stringify(config, null, 2); }], ['Import', () => { if (area.hidden) {
                    area.hidden = false;
                    return;
                } try {
                    apply(JSON.parse(area.value));
                }
                catch (e) {
                    alert('Invalid JSON: ' + e.message);
                } }], ['Export', () => { const u = URL.createObjectURL(new Blob([JSON.stringify(config, null, 2)], {
                    type: 'application/json'
                })); const a = document.createElement('a'); a.href = u; a.download = 'spectral-prism-settings.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }]]) {
            const b = document.createElement('button');
            b.textContent = name;
            b.onclick = fn;
            buttons.append(b);
        }
        panel.append(buttons, area);
    }
    build();
    return {
        refresh: build
    };
}

