const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose").default;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, enum: ["Farmer", "Buyer"], required: true },
    preferredLanguage: { type: String, default: "en" },
    phone: { type: String, required: true, unique: true }, // Ensure phone numbers are unique
    email: { type: String, required: true, unique: true }, // Ensure emails are unique
    address: String,
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Configure Passport-Local Mongoose to use 'email' as the primary login field
userSchema.plugin(passportLocalMongoose, { usernameField: "email" });

module.exports = mongoose.model("User", userSchema);