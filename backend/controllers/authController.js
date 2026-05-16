const User = require("../models/User");
const passport = require("passport");
const ExpressError = require("../utils/ExpressError");
const wrapAsync = require("../utils/wrapAsync");

// ================= REGISTER (SIGN UP) =================
exports.registerUser = wrapAsync(async (req, res) => {
  const { name, phone, email, password, role, address, preferredLanguage } =
    req.body;

  if (!name || !phone || !email || !password || !role) {
    throw new ExpressError("Please fill in all fields.", 400);
  }

  // Explicitly check for duplicate user to handle it cleanly without try...catch
  const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
  if (existingUser) {
    throw new ExpressError(
      "An account with this Email or Phone already exists.",
      409,
    );
  }

  const newUser = new User({
    name,
    phone,
    email,
    role,
    preferredLanguage: preferredLanguage || "en",
    address: role === "Farmer" ? address : undefined,
  });

  // Passport Local Mongoose: Hashes the password and saves to DB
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
});

// ================= LOGIN (SESSION BASED) =================
exports.loginUser = wrapAsync(async (req, res) => {
  const { loginId, password } = req.body;

  if (!loginId || !password) {
    throw new ExpressError("Email/Phone and Password are required.", 400);
  }

  const user = await User.findOne({
    $or: [{ email: loginId }, { phone: loginId }],
  });

  if (!user) {
    throw new ExpressError("No account found with this Email or Phone.", 401);
  }

  const { user: authUser, error } = await user.authenticate(password);

  if (error || !authUser) {
    throw new ExpressError("Incorrect Password!", 401);
  }

  // Promisified Passport's login method to avoid nested callbacks
  await new Promise((resolve, reject) => {
    req.logIn(authUser, (err) => {
      if (err) {
        console.error("Session Error:", err);
        reject(new ExpressError("Failed to create session.", 500));
      }
      resolve();
    });
  });

  res.status(200).json({
    success: true,
    message: "Login successful!",
    user: {
      _id: authUser._id,
      name: authUser.name,
      email: authUser.email,
      phone: authUser.phone,
      role: authUser.role,
      isAdmin: authUser.isAdmin,
    },
  });
});

// ================= LOGOUT =================
exports.logoutUser = wrapAsync(async (req, res) => {
  // Promisified Passport's logout method for clean async/await flow
  await new Promise((resolve, reject) => {
    req.logout((err) => {
      if (err) reject(new ExpressError("Error logging out.", 500));
      resolve();
    });
  });

  res.clearCookie("connect.sid"); // Clear the session ID cookie
  res.status(200).json({ success: true, message: "Logged out successfully." });
});
