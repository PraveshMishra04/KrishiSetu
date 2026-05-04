const express = require('express');
const router = express.Router();
const farmerController = require('../controllers/farmerController');
const upload = require('../middlewares/upload'); // Hamara Cloudinary setup

// Route: POST /api/farmer/kyc
// 'aadhaarImage' wahi naam hona chahiye jo Hoppscotch/Frontend se bheja jayega
router.post('/kyc', upload.single('aadhaarImage'), farmerController.completeKYC);

module.exports = router;