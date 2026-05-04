const User = require('../models/User');

exports.completeKYC = async (req, res) => {
    try {
        // 1. Check karna ki photo upload hui ya nahi
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please upload your Aadhaar image.' });
        }

        const { address, latitude, longitude } = req.body;
        const userId = req.user._id; // Passport session se logged-in user ki ID milegi

        // 2. User (Farmer) ko update karna
        const updatedFarmer = await User.findByIdAndUpdate(userId, {
            address: address,
            aadhaarImage: req.file.path, // Cloudinary ka URL yahan save hoga
            location: {
                type: 'Point',
                coordinates: [parseFloat(longitude), parseFloat(latitude)] // [long, lat] format
            },
            kycStatus: 'Pending' // Admin ke verify karne ka wait karega
        }, { new: true });

        res.status(200).json({
            success: true,
            message: 'KYC details submitted successfully! Waiting for Admin approval.',
            farmer: updatedFarmer
        });

    } catch (error) {
        console.error('KYC Error:', error);
        res.status(500).json({ success: false, message: 'Error submitting KYC.' });
    }
};