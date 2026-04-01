const { Router } = require('express');
const { summary, byCategory, trends, recent } = require('../controllers/dashboard.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = Router();
router.use(authenticate, authorize('analyst', 'admin'));

router.get('/summary',     summary);
router.get('/by-category', byCategory);
router.get('/trends',      trends);
router.get('/recent',      recent);

module.exports = router;
