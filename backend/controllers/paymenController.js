const Order = require('../models/Order');

// 1. Fake Bill Generate karna (Frontend ko bhejney ke liye)
exports.createPaymentOrder = async (req, res) => {
    try {
        const { orderId } = req.body;
        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

        // Hum Razorpay jaisi hi ek Fake Order ID bana lenge
        const fakeRazorpayOrderId = "order_mock_" + Math.random().toString(36).substring(7);

        res.status(200).json({
            success: true,
            razorpayOrderId: fakeRazorpayOrderId, // Frontend ko lagega asli hai
            amount: order.totalAmount * 100,
            orderId: order._id
        });
    } catch (error) {
        console.error('Payment Error:', error);
        res.status(500).json({ success: false, message: 'Payment initiation failed' });
    }
};

// 2. Fake Payment Verify karna (Bina asli verification ke Success mark karna)
exports.verifyPayment = async (req, res) => {
    try {
        const { orderId } = req.body;

        // Seedha database mein order status Success kar denge
        await Order.findByIdAndUpdate(orderId, {
            paymentStatus: 'Success',
            razorpayOrderId: "mock_razorpay_id_123",
            razorpayPaymentId: "mock_payment_id_456"
        });

        res.status(200).json({ success: true, message: 'Mock Payment successful! Order placed.' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error during payment verification' });
    }
};