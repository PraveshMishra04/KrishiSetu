const Order = require("../models/Order");
const Crop = require("../models/Crop");
const ExpressError = require("../utils/ExpressError");
const wrapAsync = require("../utils/wrapAsync");

// === PLACE NEW ORDER (FROM CART) ===
exports.placeOrder = wrapAsync(async (req, res) => {
  const { items, deliveryType, paymentMethod, shippingAddress } = req.body;
  const buyerId = req.user._id;

  if (!items || items.length === 0) {
    throw new ExpressError("Cart is empty.", 400);
  }

  // Format the address for the farmer
  let formattedAddress = "Self-Pickup";
  if (deliveryType === "Home Delivery" && shippingAddress) {
    formattedAddress = `${shippingAddress.fullName}, ${shippingAddress.address}, ${shippingAddress.city} - ${shippingAddress.pincode}. (Phone: ${shippingAddress.phone})`;
  }

  // Map the cart array to create individual order objects
  const ordersArray = items.map((item) => ({
    buyer: buyerId,
    farmer: item.farmer,
    crop: item.crop,
    quantityOrdered: item.quantity,
    totalAmount: item.price * item.quantity,
    address: formattedAddress,
    deliveryType: deliveryType,
    paymentMethod: paymentMethod,
    orderStatus: "Pending",
    paymentStatus: paymentMethod === "Online" ? "Success" : "Pending",
  }));

  // Save all orders to the database in a single operation
  await Order.insertMany(ordersArray);

  // Decrease the available stock for each ordered crop
  for (let item of items) {
    await Crop.findByIdAndUpdate(item.crop, {
      $inc: { stockAvailable: -item.quantity },
    });
  }

  res.status(201).json({
    success: true,
    message: "Order placed successfully!",
  });
});

// === GET ALL ORDERS FOR LOGGED-IN BUYER ===
exports.getMyOrders = wrapAsync(async (req, res) => {
  const userId = req.user._id;

  const orders = await Order.find({ buyer: userId })
    .populate("crop")
    .populate("farmer", "name phone address")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    orders: orders,
  });
});

// === GET ALL RECEIVED ORDERS FOR LOGGED-IN FARMER ===
exports.getFarmerOrders = wrapAsync(async (req, res) => {
  const farmerId = req.user._id || req.user.id;

  const orders = await Order.find({ farmer: farmerId })
    .populate("crop", "title price unit")
    .populate("buyer", "name phone address")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    orders,
  });
});

// === UPDATE ORDER STATUS ===
exports.updateOrderStatus = wrapAsync(async (req, res) => {
  const { status } = req.body;
  const orderId = req.params.id;
  const userRole = req.user.role;

  const order = await Order.findById(orderId);
  if (!order) {
    throw new ExpressError("Order not found!", 404);
  }

  if (order.orderStatus === "Cancelled") {
    throw new ExpressError(
      "This order is already cancelled. Status cannot be changed.",
      400,
    );
  }

  if (["Delivered", "Completed"].includes(order.orderStatus)) {
    throw new ExpressError(
      "Items have been delivered. Status cannot be changed.",
      400,
    );
  }

  // Role-specific validations for Buyers
  if (userRole === "Buyer") {
    if (status !== "Cancelled") {
      throw new ExpressError("You are only allowed to cancel orders.", 403);
    }

    if (
      ["Out for Delivery", "Delivered", "Completed"].includes(order.orderStatus)
    ) {
      throw new ExpressError(
        "The items are out for delivery! The order can no longer be cancelled.",
        400,
      );
    }
  }

  // If an order is being cancelled, add the quantity back to the crop's available stock
  if (status === "Cancelled" && order.orderStatus !== "Cancelled") {
    const crop = await Crop.findById(order.crop);
    if (crop) {
      crop.stockAvailable += order.quantityOrdered;
      await crop.save();
    }
  }

  order.orderStatus = status;
  await order.save();

  res.status(200).json({
    success: true,
    message: `Status successfully updated to ${status}`,
  });
});

// === GET FARMER DASHBOARD STATISTICS (WITH FILTERS) ===
exports.getFarmerStats = wrapAsync(async (req, res) => {
  const farmerId = req.user._id;
  const { filter } = req.query; // Frontend se filter aayega: 'daily', 'weekly', 'monthly'

  // 1. Dynamic Match & Group Stage for Earnings Chart
  let matchStage = {
    farmer: farmerId,
    orderStatus: { $in: ["Delivered", "Completed"] },
  };
  let groupBy = {};
  const now = new Date();

  if (filter === "daily") {
    // Pichle 7 din ka data
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(now.getDate() - 7);
    matchStage.createdAt = { $gte: sevenDaysAgo };
    groupBy = { $dateToString: { format: "%m/%d", date: "$createdAt" } }; // Output format: "05/24"
  } else if (filter === "weekly") {
    // Pichle 4 weeks (lagbhag 28 days) ka data
    const twentyEightDaysAgo = new Date();
    twentyEightDaysAgo.setDate(now.getDate() - 28);
    matchStage.createdAt = { $gte: twentyEightDaysAgo };
    groupBy = { $isoWeek: "$createdAt" }; // Returns week number (1-52)
  } else {
    // Default: Monthly (Is saal ka data)
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    matchStage.createdAt = { $gte: startOfYear };
    groupBy = { $month: "$createdAt" }; // Returns month number (1-12)
  }

  // 2. Earnings Aggregation
  const salesData = await Order.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: groupBy,
        totalSales: { $sum: "$totalAmount" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // 3. Format Sales Data for Recharts
  let formattedChartData = [];
  if (filter === "daily") {
    formattedChartData = salesData.map((item) => ({
      name: item._id,
      sales: item.totalSales,
    }));
  } else if (filter === "weekly") {
    formattedChartData = salesData.map((item) => ({
      name: `Week ${item._id}`,
      sales: item.totalSales,
    }));
  } else {
    const monthNames = [ "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" ];
    formattedChartData = salesData.map((item) => ({
      name: monthNames[item._id - 1],
      sales: item.totalSales,
    }));
  }

  // 4. Order Status Aggregation (Pie Chart - All Time Data)
  const statusData = await Order.aggregate([
    { $match: { farmer: farmerId } },
    {
      $group: {
        _id: "$orderStatus",
        value: { $sum: 1 },
      },
    },
  ]);

  const formattedStatusData = statusData.map((item) => ({
    name: item._id,
    value: item.value,
  }));

  // 5. Total Top-Level Stats
  const allOrders = await Order.find({ farmer: farmerId });

  const totalEarnings = allOrders
    .filter((o) => ["Delivered", "Completed"].includes(o.orderStatus))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  res.status(200).json({
    success: true,
    stats: {
      totalEarnings,
      totalOrders: allOrders.length,
      pendingOrders: allOrders.filter((o) => o.orderStatus === "Pending")
        .length,
      totalCrops: await Crop.countDocuments({ farmer: farmerId }),
    },
    chartData: formattedChartData,
    pieData: formattedStatusData,
  });
});
