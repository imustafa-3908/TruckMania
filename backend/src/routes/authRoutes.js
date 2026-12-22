const router = require('express').Router();
const { register, login } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { getMe } = require('../controllers/userController');

router.post('/register', register);
router.post('/signup', register);
router.post('/login', login);
router.post('/logout', (_req, res) => res.json({ ok: true }));
router.get('/me', requireAuth, getMe);

module.exports = router;
    