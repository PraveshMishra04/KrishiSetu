const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
require('dotenv').config();

// 1. Cloudinary ko apne account ki chaabiyan (keys) dena
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_KEY,
    api_secret: process.env.CLOUDINARY_SECRET
});

// 2. Multer Storage Setup: Ye batayega ki photo kahan aur kis format mein save karni hai
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'KrishiSetu_Uploads', // Cloudinary ke andar is naam ka folder ban jayega
        allowedFormats: ['jpg', 'jpeg', 'png'], // Sirf image formats allow karenge
        // transformation: [{ width: 500, height: 500, crop: 'limit' }] // Baad me size limit karna ho toh ye use kar sakte hain
    },
});

// 3. Upload variable ko export karna taaki aage APIs mein use kar sakein
const upload = multer({ storage: storage });

module.exports = upload;