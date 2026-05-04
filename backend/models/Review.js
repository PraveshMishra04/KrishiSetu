const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    
    type: { type: String, enum: ['Review', 'Complaint'], required: true },
    
    // Sirf Review ke liye
    rating: { type: Number, min: 1, max: 5 }, 
    comment: String,
    
    // Sirf Complaint ke liye (Admin Dashboard pe dikhega)
    complaintDescription: String,
    adminActionTaken: { type: Boolean, default: false },
    adminNotes: String
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);