const Order = require("../models/Order");
const ExpressError = require("../utils/ExpressError");
const wrapAsync = require("../utils/wrapAsync");

// === GENERATE MOCK PAYMENT ORDER ===
exports.createPaymentOrder = wrapAsync(async (req, res) => {
  const { orderId } = req.body;
  const order = await Order.findById(orderId);

  if (!order) {
    throw new ExpressError("Order not found.", 404);
  }

  // Generate a mock Order ID similar to Razorpay's format
  const fakeRazorpayOrderId =
    "order_mock_" + Math.random().toString(36).substring(7);

  res.status(200).json({
    success: true,
    razorpayOrderId: fakeRazorpayOrderId, // The frontend will treat this as a real ID
    amount: order.totalAmount * 100, // Keeping the amount format consistent (usually in paise)
    orderId: order._id,
  });
});

// === VERIFY MOCK PAYMENT ===
exports.verifyPayment = wrapAsync(async (req, res) => {
  const { orderId } = req.body;

  // Directly update the order's payment status to 'Success' in the database
  await Order.findByIdAndUpdate(orderId, {
    paymentStatus: "Success",
    razorpayOrderId: "mock_razorpay_id_123",
    razorpayPaymentId: "mock_payment_id_456",
  });

  res.status(200).json({
    success: true,
    message: "Mock payment successful! Order confirmed.",
  });
});
