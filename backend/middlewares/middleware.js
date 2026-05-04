// Check karna ki user login hai ya nahi
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res
      .status(401)
      .json({ success: false, message: "Bhai, pehle login toh kar lo!" });
  }
  next();
};

// Check karna ki user 'Farmer' hi hai (Buyer fasal nahi bech sakta)
module.exports.isFarmer = (req, res, next) => {
  if (req.user.role !== "Farmer") {
    return res
      .status(403)
      .json({
        success: false,
        message: "Sirf Kisan hi fasal list kar sakte hain.",
      });
  }
  next();
};

// Check karna ki user 'Admin' hi hai
module.exports.isAdmin = (req, res, next) => {
  // Agar user ka role Admin nahi hai, toh bahar nikal do
  if (req.user.role !== "Admin") {
    return res.status(403).json({
      success: false,
      message: "Access Denied! Sirf Admin isko access kar sakta hai.",
    });
  }
  next();
};

// middlewares/auth.js

exports.isAuthenticatedUser = (req, res, next) => {
    // Passport.js automatically attaches isAuthenticated() to the request object
    if (req.isAuthenticated()) {
        // User is logged in, move to the next function
        return next();
    }
    
    // If not logged in
    return res.status(401).json({ 
        success: false, 
        message: "Please login to access this resource." 
    });
};

// middlewares/auth.js

// 1. Check if user is logged in
exports.isAuthenticatedUser = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    return res.status(401).json({ 
        success: false, 
        message: "Please login to access this resource." 
    });
};

// 2. Check if logged in user is an Admin
exports.isAdmin = (req, res, next) => {
    // req.user automatically Passport se aata hai agar user logged in ho
    if (req.user && req.user.isAdmin === true) {
        return next();
    }
    return res.status(403).json({ 
        success: false, 
        message: "Access Denied! You are not authorized to view this page." 
    });
};