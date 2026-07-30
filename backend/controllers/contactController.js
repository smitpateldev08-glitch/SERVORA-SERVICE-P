import Contact from "../models/Contact.js";

// ============================================
// 1. CREATE CONTACT
// POST /api/contact/create (ya jo bhi route ho)
// ============================================

export const createContact = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    // --------------------------------------------
    // Validate Required Fields
    // --------------------------------------------
    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    // --------------------------------------------
    // Create Contact Document
    // --------------------------------------------
    const contact = await Contact.create({
      name,
      email,
      message,
    });

    // --------------------------------------------
    // Response
    // --------------------------------------------
    return res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: contact,
    });

  } catch (error) {
    console.error("Create Contact Error:", error);
    next(error);
  }
};