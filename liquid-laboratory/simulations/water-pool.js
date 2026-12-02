export default {
    id: 'water-pool',
    engine: 'heightfield',
    capabilities: ['chamber', 'heightfield'],
    initialize(context) {
        context.config.view.mode = '3D';
    }
};
