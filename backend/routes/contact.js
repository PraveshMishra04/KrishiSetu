const express = require('express');
const router = express.Router();

// Import Controller function
const { submitContactForm } = require('../controllers/contactController');

// === CONTACT ROUTES ===
// Route to submit a contact form query
router.route('/contact')
    .post(submitContactForm);

module.exports = router;