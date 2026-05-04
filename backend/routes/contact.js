const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

const { submitContactForm } = require('../controllers/contactController');

router.post('/contact', async (req, res) => {
    try {
        const newContact = await Contact.create(req.body);
        res.status(201).json({ success: true, message: "Message received successfully." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Failed to send message." });
    }
});

module.exports = router;