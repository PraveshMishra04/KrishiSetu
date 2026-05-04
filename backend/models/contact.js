const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true }, // Reply karne ke liye
    phone: { type: String },
    
    subject: { 
        type: String, 
        enum: ['General Inquiry', 'Platform Feedback', 'Technical Issue', 'Partnership', 'Other'],
        default: 'General Inquiry'
    },
    message: { type: String, required: true },
    
    // Agar kisi logged-in user (Farmer/Buyer) ne form bhara hai, toh uski ID save kar lenge
    // Agar bina login kiye bahar se form bhara hai, toh ye null rahega
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    
    // Admin Dashboard Tracking ke liye
    status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
    adminNotes: String // Admin apne reference ke liye notes likh sakta hai
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);