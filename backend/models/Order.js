const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    crop: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },

    quantityOrdered: { type: Number, required: true },
    totalAmount: { type: Number, required: true },
    address: String,
    deliveryType: { type: String, enum: ['Self-Pickup', 'Home Delivery'], required: true },

    // 🔥 New field for payment method
    paymentMethod: { type: String, enum: ['Online', 'COD'], required: true },

    orderStatus: {
        type: String,
        enum: ['Pending', 'Confirmed', 'Out for Delivery', 'Completed', 'Cancelled', 'Delivered'],
        default: 'Pending'
    },

    trackingId: String,
    paymentStatus: { type: String, enum: ['Pending', 'Success', 'Failed'], default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);