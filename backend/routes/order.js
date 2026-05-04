const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { isLoggedIn, isFarmer } = require('../middlewares/middleware'); 

// --- BUYER ROUTES ---

// 🔥 Order place karne ke liye (Ab ye array ko handle karega)
router.post('/create', isLoggedIn, orderController.placeOrder);

// Buyer apne orders dekhne ke liye
router.get('/my-orders', isLoggedIn, orderController.getMyOrders);

// --- FARMER ROUTES ---

// Farmer Dashboard Stats
router.get('/farmer/stats', isLoggedIn, isFarmer, orderController.getFarmerStats);

// Farmer apne paas aaye huye orders dekhne ke liye
router.get('/farmer-orders', isLoggedIn, isFarmer, orderController.getFarmerOrders);

// Order ka status update karne ke liye
router.put('/:id/status', isLoggedIn, orderController.updateOrderStatus);
router.put('/update-status/:id', isLoggedIn, orderController.updateOrderStatus);

module.exports = router;