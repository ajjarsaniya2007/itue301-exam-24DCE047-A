const express = require('express');
const { listHubs, toggleHubOperational } = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Public route: list all courier hubs (cached with node-cache)
router.get('/', listHubs);

// Agent-only route: toggle hub operational status and invalidate cache
router.patch('/:id', authGuard, authorize('agent'), toggleHubOperational);

module.exports = router;
