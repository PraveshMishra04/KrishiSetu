const User = require("../models/User");
const Contact = require("../models/Contact");
const ExpressError = require("../utils/ExpressError");
const wrapAsync = require("../utils/wrapAsync");

// Get all users (Buyers & Farmers)
exports.getAllUsers = wrapAsync(async (req, res) => {
  // Exclude hash and salt to prevent sending sensitive password details to the frontend
  const users = await User.find().select("-hash -salt");

  res.status(200).json({
    success: true,
    users,
  });
});

// Get all contact queries
exports.getAllContacts = wrapAsync(async (req, res) => {
  // Sort by createdAt descending so the newest messages appear first
  const contacts = await Contact.find().sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    contacts,
  });
});

// Update contact query status
exports.updateContactStatus = wrapAsync(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  // Ensure status is valid before updating
  const validStatuses = ["Open", "In Progress", "Resolved"];
  if (!validStatuses.includes(status)) {
    throw new ExpressError("Invalid status value provided.", 400);
  }

  const contact = await Contact.findById(id);

  if (!contact) {
    throw new ExpressError("Contact query not found.", 404);
  }

  // Backend enforcement: Prevent changing status if already resolved
  if (contact.status === "Resolved") {
    throw new ExpressError(
      "Cannot change the status of a resolved ticket.",
      400,
    );
  }

  contact.status = status;
  await contact.save();

  res.status(200).json({
    success: true,
    message: "Status updated successfully.",
    contact,
  });
});
