const express = require('express');
const router = express.Router();

const cropController = require('../controllers/cropController');
const { updateCrop, deleteCrop, getCropEnums, getCropReviews, addCropReview, updateReview, deleteReview, getCategoryStats } = require('../controllers/cropController');
const upload = require('../middlewares/upload');
const { isLoggedIn, isFarmer, isAuthenticatedUser } = require('../middlewares/middleware');
router.get('/', cropController.getAllCrops);
router.post('/add', isLoggedIn, isFarmer, upload.array('images', 4), cropController.addCrop);

// 🔥 ISKO UPAR LAANA HAI
router.get('/enums/data', cropController.getCropEnums); 

router.get('/category-stats', getCategoryStats);

router.get('/:id/reviews', cropController.getCropReviews);
router.post('/:id/reviews', isLoggedIn, cropController.addCropReview);
router.put('/:id/reviews/:reviewId', isAuthenticatedUser, updateReview)
router.delete('/:id/reviews/:reviewId', isAuthenticatedUser, deleteReview)

// 🔥 ISKO SABSE NEECHE RAKHNA HAI (Single ID routes always at bottom)
router.get('/:id', cropController.getCropById);
router.put('/:id', isLoggedIn, isFarmer, upload.array('images', 5), cropController.updateCrop);
router.delete('/:id', isLoggedIn, isFarmer, cropController.deleteCrop);

module.exports = router;