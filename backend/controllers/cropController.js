const Crop = require("../models/Crop");

// Fasal (Crop) add karne ka logic
exports.addCrop = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      price,
      unit,
      stockAvailable,
    } = req.body;

    // Passport.js session se directly logged-in kisan ki ID nikalna
    const farmerId = req.user._id;

    // Agar multiple images aayi hain, toh un sabke URL nikalna
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      imageUrls = req.files.map((file) => file.path);
    }

    // Naya Crop object banana
    const newCrop = new Crop({
      farmer: farmerId,
      title,
      description,
      category,
      price,
      unit,
      stockAvailable,
      images: imageUrls, // Array of links
    });

    const savedCrop = await newCrop.save();

    res.status(201).json({
      success: true,
      message: "Crop listed successfully on KrishiSetu!",
      crop: savedCrop,
    });
  } catch (error) {
    console.error("Error adding crop:", error);
    res
      .status(500)
      .json({ success: false, message: "Server Error while adding crop." });
  }
};

// Saari fasal dikhane ka logic (with Filters)
exports.getAllCrops = async (req, res) => {
  try {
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

    // 3. Search by Name (Gehun, Aloo, etc.)
    if (search) {
      query.title = { $regex: search, $options: "i" }; // 'i' matlab case-insensitive
    }

    // Fasal nikalna aur saath mein Kisan ki details (naam aur location) bhi nikalna
    const crops = await Crop.find(query).populate(
      "farmer",
      "name location address phone",
    );

    res.status(200).json({
      success: true,
      count: crops.length,
      crops: crops,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Fasal load karne mein dikkat aa rahi hai.",
    });
  }
};

// 🔥 NAYA FUNCTION: Single fasal (Crop) ki detail nikalne ke liye
exports.getCropById = async (req, res) => {
  try {
    // ID ke basis par fasal dhoondhna aur kisan ki details jodna
    const crop = await Crop.findById(req.params.id).populate(
      "farmer",
      "name phone address",
    );

    if (!crop) {
      return res
        .status(404)
        .json({ success: false, message: "Fasal nahi mili" });
    }

    res.status(200).json({ success: true, crop });
  } catch (error) {
    console.error("Single crop fetch error:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 🔥 FASAL UPDATE KARNA (EDIT)
// 🔥 FASAL UPDATE KARNA (EDIT)
exports.updateCrop = async (req, res) => {
  try {
    let crop = await Crop.findById(req.params.id);
    if (!crop) return res.status(404).json({ success: false, message: "Fasal nahi mili." });

    // Security check
    if (crop.farmer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Aap is fasal ko edit nahi kar sakte." });
    }

    // 1. Text data ko set karo jo req.body mein aaya hai
    const updateData = {
      title: req.body.title,
      description: req.body.description,
      price: req.body.price,
      category: req.body.category,
      unit: req.body.unit,
      stockAvailable: req.body.stockAvailable
    };

    // 2. Agar user ne nayi images upload ki hain (req.files array mein aayengi)
    if (req.files && req.files.length > 0) {
      // Multer/Cloudinary jo naye URLs dega, unko nikal lo
      const imageArray = req.files.map((file) => file.path);
      updateData.images = imageArray; // Purani images hata kar nayi daal do
    }

    // 3. Database mein finally update maro
    crop = await Crop.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, message: "Fasal ekdum mast update ho gayi!", crop });
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ success: false, message: "Update karne mein dikkat aayi." });
  }
};

// 🔥 FASAL DELETE KARNA
exports.deleteCrop = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop)
      return res
        .status(404)
        .json({ success: false, message: "Fasal nahi mili." });

    // Security: Sirf fasal ka asli owner hi delete kar sakta hai
    if (crop.farmer.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({
          success: false,
          message: "Aap is fasal ko delete nahi kar sakte.",
        });
    }

    await crop.deleteOne();

    res
      .status(200)
      .json({ success: true, message: "Fasal successfully delete ho gayi." });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Delete karne mein dikkat aayi." });
  }
};

// 🔥 Database se Categories aur Units nikalna
exports.getCropEnums = (req, res) => {
  try {
    const categories = Crop.schema.path('category').enumValues;
    const units = Crop.schema.path('unit').enumValues;
    
    res.status(200).json({ success: true, categories, units });
  } catch (error) {
    res.status(500).json({ success: false, message: "Enums load nahi huye" });
  }
};

exports.getCropReviews = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);
    if (!crop) return res.status(404).json({ message: "Crop nahi mili" });

    // 🔥 Pehle normal array mein convert karo, phir safely sort karo
    let allReviews = [];
    if (crop.reviews && crop.reviews.length > 0) {
      allReviews = [...crop.reviews];
      allReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    res.status(200).json({
      success: true,
      reviews: allReviews,
      avgRating: crop.avgRating,
      numReviews: crop.numReviews
    });
  } catch (error) {
    console.error("Fetch Review Error:", error);
    res.status(500).json({ message: "Reviews load nahi huye" });
  }
};


exports.addCropReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const crop = await Crop.findById(req.params.id);

    if (!crop) return res.status(404).json({ message: "Crop nahi mili" });

    if (!crop.reviews) {
      crop.reviews = [];
    }

    const userId = req.user?._id || req.user?.id; 
    const userName = req.user?.name || "Verified Buyer";

    if (!userId) {
      return res.status(401).json({ message: "Aap login nahi hain." });
    }

    const review = {
      buyer: userId,
      name: userName,
      rating: Number(rating),
      comment: String(comment)
    };

    // 🔥 SIRF EK BAAR PUSH KARNA HAI
    crop.reviews.push(review);
    
    // Average aur Count update karo
    crop.numReviews = crop.reviews.length;
    crop.avgRating = crop.reviews.reduce((acc, item) => item.rating + acc, 0) / crop.reviews.length;

    crop.markModified('reviews');
    await crop.save();

    res.status(201).json({ success: true, message: "Review successfully add ho gaya! ⭐" });
  } catch (error) {
    console.error("🔥 REVIEW ADD ERROR:", error);
    res.status(500).json({ message: "Review add karne mein dikkat aayi." });
  }
};

// ==========================================
// 📝 EDIT/UPDATE A REVIEW
// ==========================================
exports.updateReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const cropId = req.params.id;
        const reviewId = req.params.reviewId;

        // 1. Fasal dhoondo
        const crop = await Crop.findById(cropId);
        if (!crop) {
            return res.status(404).json({ message: "Crop not found!" });
        }

        // 2. Wo specific review dhoondo
        const review = crop.reviews.id(reviewId);
        if (!review) {
            return res.status(404).json({ message: "Review not found!" });
        }

        // 3. Security Check: Kya ye wahi user hai jisne review diya tha?
        if (review.buyer.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "You can only edit your own reviews!" });
        }

        // 4. Update the values
        review.rating = Number(rating);
        review.comment = comment;

        // 5. Nayi Average Rating Calculate karo
        crop.avgRating = crop.reviews.reduce((acc, item) => item.rating + acc, 0) / crop.reviews.length;

        await crop.save({ validateBeforeSave: false });

        res.status(200).json({
            success: true,
            message: "Review updated successfully",
            review
        });

    } catch (error) {
        console.error("Update Review Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

// ==========================================
// 🗑️ DELETE A REVIEW
// ==========================================
exports.deleteReview = async (req, res) => {
    try {
        const cropId = req.params.id;
        const reviewId = req.params.reviewId;

        const crop = await Crop.findById(cropId);
        if (!crop) {
            return res.status(404).json({ message: "Crop not found!" });
        }

        const review = crop.reviews.id(reviewId);
        if (!review) {
            return res.status(404).json({ message: "Review not found!" });
        }

        // Security Check
        if (review.buyer.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "You can only delete your own reviews!" });
        }

        // Mongoose ka pull() method directly array se item hata deta hai
        crop.reviews.pull(reviewId);
        
        // Total count update karo
        crop.numReviews = crop.reviews.length;

        // Agar saare review delete ho gaye toh rating 0 kar do, warna wapas calculate karo
        if (crop.numReviews === 0) {
            crop.avgRating = 0;
        } else {
            crop.avgRating = crop.reviews.reduce((acc, item) => item.rating + acc, 0) / crop.reviews.length;
        }

        await crop.save({ validateBeforeSave: false });

        res.status(200).json({
            success: true,
            message: "Review deleted successfully"
        });

    } catch (error) {
        console.error("Delete Review Error:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

exports.getCategoryStats = async (req, res) => {
    try {
        // MongoDB aggregation ka use karke count nikalna
        const stats = await Crop.aggregate([
            {
                $group: {
                    _id: "$category",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Array ko object mein convert karna { Grains: 12, Vegetables: 45 }
        const formattedStats = {};
        stats.forEach(item => {
            formattedStats[item._id] = item.count;
        });

        res.status(200).json({ success: true, stats: formattedStats });
    } catch (error) {
        res.status(500).json({ success: false, message: "Stats fetch nahi ho paye" });
    }
};