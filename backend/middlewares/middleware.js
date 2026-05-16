const ExpressError = require("../utils/ExpressError");

// Check if user is logged in
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    throw new ExpressError("Please login first to continue!", 401);
  }
  next();
};

// Check if user is 'Farmer' (Buyers cannot sell crops)
module.exports.isFarmer = (req, res, next) => {
  if (req.user.role !== "Farmer") {
    throw new ExpressError("Only Farmers can list crops.", 403);
  }
  next();
};

// Check if user is 'Admin'
module.exports.isAdmin = (req, res, next) => {
  // 🔥 FIX: Check the boolean property 'isAdmin' instead of the string 'role'
  // Agar user ke paas dono mein se kuch bhi nahi hai, tabhi block karo
  if (!req.user.isAdmin && req.user.role !== "Admin") {
    throw new ExpressError("Access Denied! Only Admin can access this.", 403);
  }
  next();
};

exports.isAuthenticatedUser = (req, res, next) => {
  // Passport.js automatically attaches isAuthenticated() to the request object
  if (req.isAuthenticated()) {
    // User is logged in, move to the next function
    return next();
  }

  // If not logged in
  throw new ExpressError("Please login to access this resource.", 401);
};
