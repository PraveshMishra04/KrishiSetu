const express = require('express');
const router = express.Router();

// Import Controller functions
const {
    getAllUsers,
    getAllContacts,
    updateContactStatus
} = require('../controllers/adminController');

// Import Middlewares
const { isLoggedIn, isAdmin } = require('../middlewares/middleware');

// === ADMIN ROUTES ===
// Route to get all users
router.route('/admin/users')
    .get(isLoggedIn, isAdmin, getAllUsers);

// Route to get all contact messages
router.route('/admin/contacts')
    .get(isLoggedIn, isAdmin, getAllContacts);

// Route to update contact message status
router.route('/admin/contacts/:id/status')
    .put(isLoggedIn, isAdmin, updateContactStatus);

module.exports = router;