const express = require('express');
const router = express.Router();

// Import Controller functions
const { placeOrder, getMyOrders, getFarmerStats, getFarmerOrders, updateOrderStatus } = require('../controllers/orderController');

// Import Middlewares
const { isLoggedIn, isFarmer } = require('../middlewares/middleware');

// === BUYER ROUTES ===
// Route to place a new order (Handles arrays of items)
router.route('/create')
    .post(isLoggedIn, placeOrder);

// Route for buyers to view their own order history
router.route('/my-orders')
    .get(isLoggedIn, getMyOrders);

// === FARMER ROUTES ===
// Route to get statistics for the Farmer Dashboard
router.route('/farmer/stats')
    .get(isLoggedIn, isFarmer, getFarmerStats);

// Route for farmers to view orders received for their crops
router.route('/farmer-orders')
    .get(isLoggedIn, isFarmer, getFarmerOrders);

// === ORDER MANAGEMENT ROUTES ===
router.route('/update-status/:id')
    .put(isLoggedIn, updateOrderStatus);

module.exports = router;