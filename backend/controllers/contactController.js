const Contact = require("../models/Contact");
const ExpressError = require("../utils/ExpressError");
const wrapAsync = require("../utils/wrapAsync");

exports.submitContactForm = wrapAsync(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;

  // Validate required fields before proceeding
  if (!name || !email || !message) {
    throw new ExpressError(
      "Name, email, and message are required fields.",
      400,
    );
  }

  // Prepare the contact data object
  const contactData = {
    name,
    email,
    phone,
    subject,
    message,
  };

  // If the user is authenticated (via Passport.js), attach their user ID to the form data
  if (req.isAuthenticated && req.isAuthenticated()) {
    contactData.user = req.user._id;
  }

  // Save the contact submission to the database
  await Contact.create(contactData);

  res.status(201).json({
    success: true,
    message: "Thank you! Your message has been sent successfully.",
  });
});
