const express = require('express');
const router = express.Router();

// Controller functions ka import
const { getAllCrops, addCrop, getCropById, updateCrop, deleteCrop, getCropEnums, getCategoryStats, getCropReviews, addCropReview, updateReview, deleteReview } = require('../controllers/cropController');

// Middlewares ka import (Using your final middleware.js names)
const upload = require('../middlewares/upload');
const { isLoggedIn, isFarmer } = require('../middlewares/middleware');

// === GENERAL CROP ROUTES ===
// Saari fasal dekhne ke liye
router.route('/')
    .get(getAllCrops);

// Nayi fasal add karne ke liye (Sirf Kisan)
router.route('/add')
    .post(isLoggedIn, isFarmer, upload.array('images', 4), addCrop);

// Dropdown data (Enums) ke liye - Isko /:id se upar rakhna zaroori hai
router.route('/enums/data')
    .get(getCropEnums);

// Category ke stats nikalne ke liye
router.route('/category-stats')
    .get(getCategoryStats);

// === REVIEW & RATING ROUTES ===
// Ek crop ke saare reviews dekhna ya naya review daalna
router.route('/:id/reviews')
    .get(getCropReviews)
    .post(isLoggedIn, addCropReview);

// Kisi specific review ko update ya delete karna
router.route('/:id/reviews/:reviewId')
    .put(isLoggedIn, updateReview)
    .delete(isLoggedIn, deleteReview);

// === SINGLE CROP BY ID (Must be at the bottom) ===
// Ek specific crop ko dekhna, edit karna ya delete karna
router.route('/:id')
    .get(getCropById)
    .put(isLoggedIn, isFarmer, upload.array('images', 5), updateCrop)
    .delete(isLoggedIn, isFarmer, deleteCrop);

module.exports = router;