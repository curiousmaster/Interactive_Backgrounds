export default {
    id: 'sandbox',
    capabilities: [
        "gravity",
        "viscosity",
        "cohesion",
        "chamber",
        "emitter",
        "obstacles"
    ],
    initialize(ctx) {
        const c = ctx.config;
        ctx.setBounds(c.chamber.width, c.chamber.height, c.chamber.width);
        if (c.obstacles.enabled) {
            ctx.addObstacle(-2, 0, c.obstacles.radius);
            ctx.addObstacle(2, -1.7, c.obstacles.radius);
            ctx.addObstacle(0, -3, c.obstacles.radius * .7);
        }
        ctx.addVolume(-ctx.width / 2 + 0.4, -ctx.height / 2 + 0.4, 3, 2);
    },
    update(ctx, dt) {
        const e = ctx.config.emitter;
        if (!e.enabled) {
            return;
        }
        ctx.emit('nozzle', e.rate, dt, () => {
            return {
                x: (e.sway ? Math.sin(ctx.time * .65) * ctx.width * .29 : 0) + (Math.random() - .5) * e.radius * 2,
                y: ctx.height / 2 - .4,
                z: (Math.random() - .5) * e.radius * 2,
                vx: 0,
                vy: -2
            };
        });
    }
};