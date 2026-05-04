const Order = require('../models/Order');
const Crop = require('../models/Crop');

// 1. 🔥 Naya Cart wala Order lagane ka logic
exports.placeOrder = async (req, res) => {
    try {
        const { items, deliveryType, paymentMethod, shippingAddress } = req.body;
        const buyerId = req.user._id;

        if (!items || items.length === 0) {
            return res.status(400).json({ success: false, message: 'Cart is empty.' });
        }

        // 🔥 Address format karna
        let formattedAddress = 'Self-Pickup';
        if (deliveryType === 'Home Delivery' && shippingAddress) {
            formattedAddress = `${shippingAddress.fullName}, ${shippingAddress.address}, ${shippingAddress.city} - ${shippingAddress.pincode}. (Phone: ${shippingAddress.phone})`;
        }

        // 🔥 Array map karke har item ka ek alag order object banana
        const ordersArray = items.map(item => ({
            buyer: buyerId,
            farmer: item.farmer, // Frontend se hum item.farmerId ke naam se bhej rahe the
            crop: item.crop,     // Frontend se item._id tha
            quantityOrdered: item.quantity,
            totalAmount: item.price * item.quantity,
            address: formattedAddress,
            deliveryType: deliveryType,
            paymentMethod: paymentMethod,
            orderStatus: 'Pending',
            paymentStatus: paymentMethod === 'Online' ? 'Success' : 'Pending'
        }));

        // 🔥 Ek hi baar mein saare orders Database mein save
        await Order.insertMany(ordersArray);

        // 🔥 Order place hone ke baad fasal ka stock kam karna
        for (let item of items) {
            await Crop.findByIdAndUpdate(item.crop, {
                $inc: { stockAvailable: -item.quantity } // Stock minus karo
            });
        }

        res.status(201).json({
            success: true,
            message: 'Order placed successfully! Aapka order lag gaya hai. 🎉'
        });

    } catch (error) {
        console.error('Order Error:', error);
        res.status(500).json({ success: false, message: 'Order lagane mein kuch error aayi hai.' });
    }
};

// 2. Buyer ke saare orders nikalne ka logic
exports.getMyOrders = async (req, res) => {
    try {
        const userId = req.user._id; 
        const orders = await Order.find({ buyer: userId })
            .populate('crop') 
            .populate('farmer', 'name phone address') 
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            orders: orders
        });

    } catch (error) {
        console.error("Fetch Orders Error:", error);
        res.status(500).json({ success: false, message: "Orders load nahi ho paye" });
    }
};

// 3. Kisan ko uske paas aaye huye orders dikhana
exports.getFarmerOrders = async (req, res) => {
  try {
    const farmerId = req.user._id || req.user.id; 
    
    const orders = await Order.find({ farmer: farmerId })
      .populate('crop', 'title price unit') 
      .populate('buyer', 'name phone address') 
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, orders });
  } catch (error) {
    console.error("Farmer Orders Error:", error);
    res.status(500).json({ success: false, message: "Orders load karne mein dikkat aayi." });
  }
};

// 4. Order ka status update karna
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const orderId = req.params.id;
    const userRole = req.user.role; 

    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ success: false, message: "Order nahi mila!" });

    if (order.orderStatus === 'Cancelled') {
      return res.status(400).json({ 
        success: false, 
        message: "Ye order pehle hi cancel ho chuka hai. Ab iska status nahi badal sakta." 
      });
    }

    if (['Delivered', 'Completed'].includes(order.orderStatus)) {
      return res.status(400).json({ 
        success: false, 
        message: "Maal deliver ho chuka hai, ab status change nahi ho sakta." 
      });
    }

    if (userRole === 'Buyer') {
      if (status !== 'Cancelled') {
        return res.status(403).json({ success: false, message: "Aap sirf cancel kar sakte hain." });
      }
      
      if (['Out for Delivery', 'Delivered', 'Completed'].includes(order.orderStatus)) {
        return res.status(400).json({ 
          success: false, 
          message: "Maal nikal chuka hai! Ab order cancel nahi kiya ja sakta." 
        });
      }
    }

    // Agar order cancel ho raha hai, toh stock wapas add kar do
    if (status === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      const crop = await Crop.findById(order.crop);
      if (crop) {
        crop.stockAvailable += order.quantityOrdered; 
        await crop.save();
      }
    }

    order.orderStatus = status;
    await order.save();

    res.status(200).json({ success: true, message: `Status updated to ${status}` });
  } catch (error) {
    console.error("🔥 UPDATE ERROR:", error);
    res.status(500).json({ success: false, message: "Server par dikkat aayi hai." });
  }
};

// 5. Kisan ke liye Dashboard Stats nikalna
exports.getFarmerStats = async (req, res) => {
  try {
    const farmerId = req.user._id;

    const monthlySales = await Order.aggregate([
      { $match: { farmer: farmerId, orderStatus: { $in: ['Delivered', 'Completed'] } } },
      {
        $group: {
          _id: { $month: "$createdAt" },
          totalSales: { $sum: "$totalAmount" }
        }
      },
      { $sort: { "_id": 1 } }
    ]);

    const statusData = await Order.aggregate([
      { $match: { farmer: farmerId } },
      {
        $group: {
          _id: "$orderStatus",
          value: { $sum: 1 }
        }
      }
    ]);

    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedMonthlySales = monthlySales.map(item => ({
      name: monthNames[item._id - 1],
      sales: item.totalSales
    }));

    const formattedStatusData = statusData.map(item => ({
      name: item._id,
      value: item.value
    }));

    const orders = await Order.find({ farmer: farmerId });
    const totalEarnings = orders
      .filter(o => ['Delivered', 'Completed'].includes(o.orderStatus))
      .reduce((sum, o) => sum + o.totalAmount, 0);

    res.status(200).json({
      success: true,
      stats: {
        totalEarnings,
        totalOrders: orders.length,
        pendingOrders: orders.filter(o => o.orderStatus === 'Pending').length,
        totalCrops: await Crop.countDocuments({ farmer: farmerId })
      },
      chartData: formattedMonthlySales,
      pieData: formattedStatusData
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Stats nikalne mein error!" });
  }
};