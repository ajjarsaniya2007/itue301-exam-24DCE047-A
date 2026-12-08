const express = require('express');
const { registerUser, loginUser } = require('../controllers/authController');

const router = express.Router();

// Public route: register a new customer
router.post('/register', registerUser);

// Public route: authenticate user and issue JWT
router.post('/login', loginUser);

module.exports = router;
