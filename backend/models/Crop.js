const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
    farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: String,
    
    // Category field for better filtering
    category: { 
        type: String, 
        enum: ['Grains', 'Vegetables', 'Fruits', 'Dairy', 'Pulses', 'Others'], 
        required: true 
    },

    price: { type: Number, required: true },
    
    // Unit field (e.g., Doodh ke liye Litre, Anaaj ke liye kg/Quintal)
    unit: { 
        type: String, 
        enum: ['kg', 'Quintal', 'Litre', 'Dozen', 'Piece'], 
        default: 'kg' 
    },
    
    stockAvailable: { type: Number, required: true }, 
    images: [{ type: String }],

    // 🔥 JADU YAHAN HAI: Ye fields tumhare code mein missing the!
    reviews: [
        {
            buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            name: { type: String, required: true },
            rating: { type: Number, required: true },
            comment: { type: String, required: true },
            createdAt: { type: Date, default: Date.now }
        }
    ],
    avgRating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 }

}, { timestamps: true });

module.exports = mongoose.model('Crop', cropSchema);