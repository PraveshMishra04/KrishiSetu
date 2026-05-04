
const express = require('express');
const router = express.Router();

// Import Controller functions
const { getAllUsers, getAllContacts, updateContactStatus } = require('../controllers/adminController');

// Import Middlewares
const { isAuthenticatedUser, isAdmin } = require('../middlewares/middleware');

// 🔥 Standard router.get use kiya hai (Clean & Simple)

// Route to get all users
router.get('/admin/users', isAuthenticatedUser, isAdmin, getAllUsers);

// Route to get all contact messages
router.get('/admin/contacts', isAuthenticatedUser, isAdmin, getAllContacts);

router.put('/admin/contacts/:id/status', isAuthenticatedUser, isAdmin, updateContactStatus);

module.exports = router;