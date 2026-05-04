
const User = require('../models/User');
const Contact = require('../models/Contact');

// Get all users (Buyers & Farmers)
exports.getAllUsers = async (req, res) => {
    try {
        // .select('-hash -salt') isliye taaki password ki details frontend pe na jayein
        const users = await User.find().select('-hash -salt');
        
        res.status(200).json({ 
            success: true, 
            users 
        });
    } catch (error) {
        console.error("Admin Get Users Error:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// Get all contact queries
exports.getAllContacts = async (req, res) => {
    try {
        // .sort({ createdAt: -1 }) se sabse naye messages sabse upar aayenge
        const contacts = await Contact.find().sort({ createdAt: -1 });
        
        res.status(200).json({ 
            success: true, 
            contacts 
        });
    } catch (error) {
        console.error("Admin Get Contacts Error:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// controllers/adminController.js

// ... (existing getAllUsers, getAllContacts) ...

exports.updateContactStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Ensure status is valid before updating
        const validStatuses = ['Open', 'In Progress', 'Resolved'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status value" });
        }

        const contact = await Contact.findById(id);

        if (!contact) {
            return res.status(404).json({ success: false, message: "Contact query not found" });
        }

        // Backend enforcement: Prevent changing status if already resolved
        if (contact.status === 'Resolved') {
            return res.status(400).json({ success: false, message: "Cannot change status of a resolved ticket." });
        }

        contact.status = status;
        await contact.save();

        res.status(200).json({ 
            success: true, 
            message: "Status updated successfully",
            contact 
        });

    } catch (error) {
        console.error("Update Contact Status Error:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};
