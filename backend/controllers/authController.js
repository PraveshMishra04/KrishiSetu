const User = require("../models/User");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const sendEmail = require('../utils/sendEmail');

// ================= REGISTER (SIGN UP) =================
exports.registerUser = async (req, res) => {
    try {
        const { name, phone, email, password, role, address, preferredLanguage } = req.body;

        if (!name || !phone || !email || !password || !role) {
            return res.status(400).json({ success: false, message: "Kripya sabhi fields bharein." });
        }

        const newUser = new User({
            name,
            phone,
            email,
            role,
            preferredLanguage: preferredLanguage || "hi",
            address: role === "Farmer" ? address : undefined,
        });

        // 🔥 Passport Local Mongoose: Ye password ko hash karega aur DB me save karega
        const registeredUser = await User.register(newUser, password);

        res.status(201).json({
            success: true,
            message: "Registration Successful!",
            user: {
                _id: registeredUser._id,
                name: registeredUser.name,
                email: registeredUser.email,
                phone: registeredUser.phone,
                role: registeredUser.role,
            },
        });

    } catch (error) {
        console.error("Register Error:", error);
        if (error.name === "UserExistsError" || error.code === 11000) {
            return res.status(409).json({ success: false, message: "Is Email ya Phone se account pehle se hai." });
        }
        res.status(500).json({ success: false, message: "Registration failed", error: error.message });
    }
};

// ================= LOGIN (SESSION BASED) =================
// ================= LOGIN (SESSION BASED) =================
exports.loginUser = async (req, res) => {
    try {
        const { loginId, password } = req.body;

        if (!loginId || !password) {
            return res.status(400).json({ success: false, message: "Email/Phone aur Password zaroori hain." });
        }

        const user = await User.findOne({
            $or: [{ email: loginId }, { phone: loginId }]
        });

        if (!user) {
            return res.status(401).json({ success: false, message: "Is Email ya Phone se account nahi mila." });
        }

        const { user: authUser, error } = await user.authenticate(password);

        if (error || !authUser) {
            return res.status(401).json({ success: false, message: "Galat Password!" });
        }

        // 🔥 Passport ka default session login (Ye tumhara connect.sid cookie banayega)
        req.logIn(authUser, (err) => {
            if (err) {
                console.error("Session Error:", err);
                return res.status(500).json({ success: false, message: "Session create nahi ho paya." });
            }

            return res.status(200).json({
                success: true,
                message: "Login successful!",
                // Token bhejne ki koi zaroorat nahi hai
                user: {
                    _id: authUser._id,
                    name: authUser.name,
                    email: authUser.email,
                    phone: authUser.phone,
                    role: authUser.role,
                    isAdmin: authUser.isAdmin // 🚨 🔥 YE LINE MISSING THI! ISE ADD KIYA HAI!
                },
            });
        });

    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({ success: false, message: "Server error during login." });
    }
};

// ================= LOGOUT =================
exports.logoutUser = (req, res) => {
    req.logout((err) => {
        if (err) return res.status(500).json({ success: false, message: "Error logging out." });
        res.clearCookie("connect.sid"); // Session ID wali cookie clear kar do
        res.status(200).json({ success: true, message: "Logged out successfully." });
    });
};

// ================= FORGOT PASSWORD =================
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        
        if (!user) return res.status(404).json({ success: false, message: "Email nahi mila." });

        const resetUrl = `http://localhost:3000/reset-password?email=${email}`;
        const message = `Namaste! Aapka password reset link: \n\n${resetUrl}`;

        await sendEmail({ email, subject: 'KrishiSetu Password Reset', message });
        res.status(200).json({ success: true, message: "Reset link bhej diya gaya hai!" });

    } catch (error) {
        res.status(500).json({ success: false, message: "Email error." });
    }
};