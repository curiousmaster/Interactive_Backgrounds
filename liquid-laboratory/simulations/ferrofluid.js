export default {
    id: 'ferrofluid',
    engine: 'heightfield',
    capabilities: ['chamber', 'heightfield', 'magnetic'],
    initialize(context) {
        context.config.view.mode = '3D';
    }
};