const router = require('express').Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const {
  getSummary,
  createTruck,
  addTruckPhoto,
  addMaintenanceLog,
  updateDriver,
} = require('../controllers/fleetController');

const fleetGuard = (req, res, next) => {
  const u = req.user;
  if (['fleet_company', 'dispatcher', 'trucks'].includes(u.role) || (u.role === 'driver' && u.driver_mode === 'independent')) return next();
  res.status(403).json({ error: 'Truck management is not available for your account' });
};

router.get('/summary', requireAuth, fleetGuard, getSummary);
router.post('/trucks', requireAuth, fleetGuard, createTruck);
router.post('/trucks/:id/photos', requireAuth, fleetGuard, addTruckPhoto);
router.post('/trucks/:id/maintenance', requireAuth, fleetGuard, addMaintenanceLog);
router.patch('/drivers/:driverId', requireAuth, requireRole('fleet_company'), updateDriver);

module.exports = router;