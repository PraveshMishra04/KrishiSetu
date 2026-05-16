const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");
require("dotenv").config();

// 1. Configure Cloudinary with account credentials
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_KEY,
  api_secret: process.env.CLOUDINARY_SECRET,
});

// 2. Multer Storage Setup: Defines where and in what format the photos will be saved
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "KrishiSetu_Uploads", // A folder with this name will be created inside Cloudinary
    allowedFormats: ["jpg", "jpeg", "png"], // Only allow image formats
    // transformation: [{ width: 500, height: 500, crop: 'limit' }] // Optional: Uncomment to limit image size and crop
  },
});

// 3. Export the upload variable to use it in API routes
const upload = multer({ storage: storage });

module.exports = upload;
