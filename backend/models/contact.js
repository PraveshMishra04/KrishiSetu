const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true }, // For replying to the user
    phone: { type: String },

    subject: {
        type: String,
        enum: ['General Inquiry', 'Platform Feedback', 'Technical Issue', 'Partnership', 'Other'],
        default: 'General Inquiry'
    },
    message: { type: String, required: true },

    // If a logged-in user (Farmer/Buyer) submits the form, save their ID
    // If submitted by a guest (not logged in), this will remain null
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },

    // For tracking status on the Admin Dashboard
    status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
    adminNotes: String // Admin can add internal notes for reference
}, { timestamps: true });

module.exports = mongoose.model('Contact', contactSchema);