const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose").default;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, enum: ["Farmer", "Buyer"], required: true },
    preferredLanguage: { type: String, default: "hi" },
    phone: { type: String, required: true, unique: true }, // ✅ Phone unique
    email: { type: String, required: true, unique: true }, // ✅ Email unique
    address: String,
    isAdmin: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.index({ location: "2dsphere" });

// Passport ko internal setup ke liye email use karne bol rahe hain
userSchema.plugin(passportLocalMongoose, { usernameField: "email" });

module.exports = mongoose.model("User", userSchema);