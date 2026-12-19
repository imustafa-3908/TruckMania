const router = require('express').Router();
const { authenticate } = require('../middleware/authMiddleware');
const { listTrucks, createTruck, listDrivers, createDriver } = require('../controllers/fleetController');
router.get('/trucks', authenticate, listTrucks);
router.post('/trucks', authenticate, createTruck);
router.get('/drivers', authenticate, listDrivers);
router.post('/drivers', authenticate, createDriver);
module.exports = router;
