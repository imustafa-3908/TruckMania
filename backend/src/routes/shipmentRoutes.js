const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const c = require('../controllers/shipmentController');

router.get('/', requireAuth, c.getShipments);
router.post('/', requireAuth, requireRole('shipper'), c.createShipment);
router.post('/:id/decision', requireAuth, requireRole('fleet_company', 'dispatcher', 'driver'), c.decideShipment);
router.patch('/:id/status', requireAuth, c.updateStatus);

module.exports = router;
