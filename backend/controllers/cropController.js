const Crop = require("../models/Crop");
const ExpressError = require("../utils/ExpressError");
const wrapAsync = require("../utils/wrapAsync");

// === ADD NEW CROP ===
exports.addCrop = wrapAsync(async (req, res) => {
  const { title, description, category, price, unit, stockAvailable } =
    req.body;

  // Extract logged-in farmer's ID from Passport.js session
  const farmerId = req.user._id;

  // If multiple images are uploaded, extract all their URLs
  let imageUrls = [];
  if (req.files && req.files.length > 0) {
    imageUrls = req.files.map((file) => file.path);
  }

  // Create new Crop object
  const newCrop = new Crop({
    farmer: farmerId,
    title,
    description,
    category,
    price,
    unit,
    stockAvailable,
    images: imageUrls,
  });

  const savedCrop = await newCrop.save();

  res.status(201).json({
    success: true,
    message: "Crop listed successfully on KrishiSetu!",
    crop: savedCrop,
  });
});

// === GET ALL CROPS (WITH FILTERS) ===
exports.getAllCrops = wrapAsync(async (req, res) => {
  const { category, minPrice, maxPrice, search } = req.query;
  let query = {};

  // 1. Category Filter (Grains, Vegetables, etc.)
  if (category) {
    query.category = category;
  }

  // 2. Price Range Filter
  if (minPrice || maxPrice) {
    query.price = { $gte: minPrice || 0, $lte: maxPrice || 999999 };
  }

  // 3. Search by Name (Wheat, Potato, etc.)
  if (search) {
    query.title = { $regex: search, $options: "i" }; // 'i' makes it case-insensitive
  }

  // Fetch crops along with Farmer's details (name, location, phone)
  const crops = await Crop.find(query).populate(
    "farmer",
    "name location address phone",
  );

  res.status(200).json({
    success: true,
    count: crops.length,
    crops: crops,
  });
});

// === GET SINGLE CROP BY ID ===
exports.getCropById = wrapAsync(async (req, res) => {
  // Find crop by ID and populate farmer details
  const crop = await Crop.findById(req.params.id).populate(
    "farmer",
    "name phone address",
  );

  if (!crop) {
    throw new ExpressError("Crop not found.", 404);
  }

  res.status(200).json({ success: true, crop });
});

// === UPDATE CROP (EDIT) ===
exports.updateCrop = wrapAsync(async (req, res) => {
  let crop = await Crop.findById(req.params.id);

  if (!crop) {
    throw new ExpressError("Crop not found.", 404);
  }

  // Security check: Only the original owner can edit the crop
  if (crop.farmer.toString() !== req.user._id.toString()) {
    throw new ExpressError(
      "You do not have permission to edit this crop.",
      403,
    );
  }

  // 1. Set text data received from req.body
  const updateData = {
    title: req.body.title,
    description: req.body.description,
    price: req.body.price,
    category: req.body.category,
    unit: req.body.unit,
    stockAvailable: req.body.stockAvailable,
  };

  // 2. If the user has uploaded new images (available in req.files array)
  if (req.files && req.files.length > 0) {
    // Extract the new URLs provided by Multer/Cloudinary
    const imageArray = req.files.map((file) => file.path);
    updateData.images = imageArray; // Replace old images with new ones
  }

  // 3. Finally, update the database
  crop = await Crop.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: "Crop updated successfully!",
    crop,
  });
});

// === DELETE CROP ===
exports.deleteCrop = wrapAsync(async (req, res) => {
  const crop = await Crop.findById(req.params.id);

  if (!crop) {
    throw new ExpressError("Crop not found.", 404);
  }

  // Security check: Only the original owner can delete the crop
  if (crop.farmer.toString() !== req.user._id.toString()) {
    throw new ExpressError(
      "You do not have permission to delete this crop.",
      403,
    );
  }

  await crop.deleteOne();

  res.status(200).json({
    success: true,
    message: "Crop deleted successfully.",
  });
});

// === GET SCHEMA ENUMS (CATEGORIES & UNITS) ===
exports.getCropEnums = (req, res) => {
  // Schema paths are synchronous, so no wrapAsync needed here
  const categories = Crop.schema.path("category").enumValues;
  const units = Crop.schema.path("unit").enumValues;

  res.status(200).json({ success: true, categories, units });
};

// === FETCH CROP REVIEWS ===
exports.getCropReviews = wrapAsync(async (req, res) => {
  const crop = await Crop.findById(req.params.id);

  if (!crop) {
    throw new ExpressError("Crop not found.", 404);
  }

  // First convert to a normal array, then safely sort by date descending
  let allReviews = [];
  if (crop.reviews && crop.reviews.length > 0) {
    allReviews = [...crop.reviews];
    allReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  res.status(200).json({
    success: true,
    reviews: allReviews,
    avgRating: crop.avgRating,
    numReviews: crop.numReviews,
  });
});

// === ADD A CROP REVIEW ===
// 
// ==========================================
exports.addCropReview = wrapAsync(async (req, res) => {
  const { rating, comment } = req.body;
  const crop = await Crop.findById(req.params.id);

  if (!crop) {
    throw new ExpressError("Crop not found.", 404);
  }

  if (!crop.reviews) {
    crop.reviews = [];
  }

  const userId = req.user?._id || req.user?.id;
  const userName = req.user?.name || "Verified Buyer";

  if (!userId) {
    throw new ExpressError("You are not logged in.", 401);
  }

  const review = {
    buyer: userId,
    name: userName,
    rating: Number(rating),
    comment: String(comment),
  };

  // Push the review to the array
  crop.reviews.push(review);

  // Update Average Rating and Review Count
  crop.numReviews = crop.reviews.length;
  crop.avgRating =
    crop.reviews.reduce((acc, item) => item.rating + acc, 0) /
    crop.reviews.length;

  crop.markModified("reviews");
  await crop.save();

  res.status(201).json({
    success: true,
    message: "Review added successfully! ⭐",
  });
});

// === EDIT/UPDATE A REVIEW ===
// 
// ==========================================
exports.updateReview = wrapAsync(async (req, res) => {
  const { rating, comment } = req.body;
  const cropId = req.params.id;
  const reviewId = req.params.reviewId;

  // 1. Find the crop
  const crop = await Crop.findById(cropId);
  if (!crop) {
    throw new ExpressError("Crop not found!", 404);
  }

  // 2. Find the specific review
  const review = crop.reviews.id(reviewId);
  if (!review) {
    throw new ExpressError("Review not found!", 404);
  }

  // 3. Security Check: Is this the same user who posted the review?
  if (review.buyer.toString() !== req.user._id.toString()) {
    throw new ExpressError("You can only edit your own reviews!", 403);
  }

  // 4. Update the values
  review.rating = Number(rating);
  review.comment = comment;

  // 5. Calculate the new Average Rating
  crop.avgRating =
    crop.reviews.reduce((acc, item) => item.rating + acc, 0) /
    crop.reviews.length;

  await crop.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: "Review updated successfully.",
    review,
  });
});

// === DELETE A REVIEW ===
exports.deleteReview = wrapAsync(async (req, res) => {
  const cropId = req.params.id;
  const reviewId = req.params.reviewId;

  const crop = await Crop.findById(cropId);
  if (!crop) {
    throw new ExpressError("Crop not found!", 404);
  }

  const review = crop.reviews.id(reviewId);
  if (!review) {
    throw new ExpressError("Review not found!", 404);
  }

  // Security Check
  if (review.buyer.toString() !== req.user._id.toString()) {
    throw new ExpressError("You can only delete your own reviews!", 403);
  }

  // Mongoose pull() method directly removes the item from the array
  crop.reviews.pull(reviewId);

  // Update the total count
  crop.numReviews = crop.reviews.length;

  // If all reviews are deleted, set rating to 0, otherwise recalculate
  if (crop.numReviews === 0) {
    crop.avgRating = 0;
  } else {
    crop.avgRating =
      crop.reviews.reduce((acc, item) => item.rating + acc, 0) /
      crop.reviews.length;
  }

  await crop.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: "Review deleted successfully.",
  });
});

// === GET CATEGORY STATISTICS ===
exports.getCategoryStats = wrapAsync(async (req, res) => {
  // Use MongoDB aggregation to get the counts per category
  const stats = await Crop.aggregate([
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
  ]);

  // Convert the array into an object (e.g., { Grains: 12, Vegetables: 45 })
  const formattedStats = {};
  stats.forEach((item) => {
    formattedStats[item._id] = item.count;
  });

  res.status(200).json({
    success: true,
    stats: formattedStats,
  });
});