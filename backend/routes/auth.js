const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// === AUTHENTICATION ROUTES ===
// Route to register a new user
router.route('/register')
    .post(authController.registerUser);

// Route to log in a user
router.route('/login')
    .post(authController.loginUser);

// Route to log out a user
router.route('/logout')
    .post(authController.logoutUser);

module.exports = router;