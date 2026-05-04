const Contact = require('../models/Contact'); // Apne model ka path sahi rakhna

exports.submitContactForm = async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        // Data object prepare kar rahe hain
        const contactData = {
            name,
            email,
            phone,
            subject,
            message
        };

        // 🔥 Passport.js ka jaadu: Agar user logged in hai, toh req.isAuthenticated() true hoga
        // Aur hum req.user._id ko form data mein save kar lenge
        if (req.isAuthenticated && req.isAuthenticated()) {
            contactData.user = req.user._id;
        }

        // Database mein save karo
        await Contact.create(contactData);

        res.status(201).json({
            success: true,
            message: "Thank you! Your message has been sent successfully."
        });

    } catch (error) {
        console.error("Contact Form Error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Failed to send message. Please try again later." 
        });
    }
};