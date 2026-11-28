
const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");
const Contact = require("../models/Contact");
const transporter = require("../config/email");

const router = express.Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Protect database management routes with an admin API key.
function requireAdminKey(req, res, next) {
  const savedKey = process.env.ADMIN_API_KEY;
  const providedKey = req.get("x-admin-key");

  if (!savedKey) {
    return res.status(503).json({
      success: false,
      message: "Admin API key is not configured."
    });
  }

  if (!providedKey) {
    return res.status(401).json({
      success: false,
      message: "Admin API key is required."
    });
  }

  const savedBuffer = Buffer.from(savedKey);
  const providedBuffer = Buffer.from(providedKey);

  if (
    savedBuffer.length !== providedBuffer.length ||
    !crypto.timingSafeEqual(savedBuffer, providedBuffer)
  ) {
    return res.status(403).json({
      success: false,
      message: "Invalid admin API key."
    });
  }

  next();
}

// Validate MongoDB contact ID.
function isValidId(id) {
  return mongoose.isValidObjectId(id);
}

// CREATE
// POST /api/contact
// Public contact form route.
router.post("/", async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and message are required."
      });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid text in the form fields."
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMessage = message.trim();
    const cleanSubject =
      typeof subject === "string" ? subject.trim() : "";

    if (cleanName.length < 2 || cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: "Name must be 2 to 80 characters."
      });
    }

    if (!isValidEmail(cleanEmail) || cleanEmail.length > 254) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    if (cleanMessage.length < 10 || cleanMessage.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message must be 10 to 2000 characters."
      });
    }

    if (cleanSubject.length > 120) {
      return res.status(400).json({
        success: false,
        message: "Subject must be 120 characters or fewer."
      });
    }

    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: "Database is not connected."
      });
    }

    // Save the contact message to MongoDB.
    const savedContact = await Contact.create({
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject || "Portfolio enquiry",
      message: cleanMessage
    });

    // Send both emails.
    // Email failure will not delete the saved contact message.
    const emailResults = await Promise.allSettled([
      // Notification email to the portfolio owner.
      transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: process.env.EMAIL_TO,
        replyTo: cleanEmail,
        subject: "New portfolio contact message",
        text: `You received a new message through your portfolio contact form.

Name: ${cleanName}
Email: ${cleanEmail}
Subject: ${cleanSubject || "Portfolio enquiry"}

Message:
${cleanMessage}`
      }),

      // Confirmation email to the visitor.
      transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: cleanEmail,
        subject: "Thank you for contacting me",
        text: `Hello ${cleanName},

Thank you for contacting me through my portfolio website.

I have received your message and will get back to you soon.

Best regards`
      })
    ]);

    const emailsSent = emailResults.every(
      (result) => result.status === "fulfilled"
    );

    if (!emailsSent) {
      console.error(
        "One or more portfolio emails could not be sent.",
        emailResults
          .filter((result) => result.status === "rejected")
          .map((result) => result.reason?.message)
      );
    }

    return res.status(201).json({
      success: true,
      message: "Contact message created successfully.",
      emailStatus: emailsSent ? "sent" : "failed",
      data: { id: savedContact._id }
    });
  } catch (error) {
    next(error);
  }
});

// READ ALL
// GET /api/contact
// Admin key required.
router.get("/", requireAdminKey, async (req, res, next) => {
  try {
    const contacts = await Contact.find()
      .sort({ createdAt: -1 })
      .select("-__v");

    return res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts
    });
  } catch (error) {
    next(error);
  }
});

// READ ONE
// GET /api/contact/:id
// Admin key required.
router.get("/:id", requireAdminKey, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID."
      });
    }

    const contact = await Contact.findById(id).select("-__v");

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found."
      });
    }

    return res.status(200).json({
      success: true,
      data: contact
    });
  } catch (error) {
    next(error);
  }
});

// UPDATE
// PUT /api/contact/:id
// Admin key required.
router.put("/:id", requireAdminKey, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID."
      });
    }

    const allowedFields = [
      "name",
      "email",
      "subject",
      "message",
      "status"
    ];

    const updates = {};
    const submittedFields = Object.keys(req.body || {});

    for (const field of submittedFields) {
      if (!allowedFields.includes(field)) {
        return res.status(400).json({
          success: false,
          message: `Field '${field}' cannot be updated.`
        });
      }

      updates[field] = req.body[field];
    }

    if (submittedFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update."
      });
    }

    if (updates.name !== undefined) {
      if (typeof updates.name !== "string") {
        return res.status(400).json({
          success: false,
          message: "Name must be text."
        });
      }

      updates.name = updates.name.trim();

      if (updates.name.length < 2 || updates.name.length > 80) {
        return res.status(400).json({
          success: false,
          message: "Name must be 2 to 80 characters."
        });
      }
    }

    if (updates.email !== undefined) {
      if (typeof updates.email !== "string") {
        return res.status(400).json({
          success: false,
          message: "Email must be text."
        });
      }

      updates.email = updates.email.trim().toLowerCase();

      if (
        !isValidEmail(updates.email) ||
        updates.email.length > 254
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email address."
        });
      }
    }

    if (updates.subject !== undefined) {
      if (typeof updates.subject !== "string") {
        return res.status(400).json({
          success: false,
          message: "Subject must be text."
        });
      }

      updates.subject = updates.subject.trim();

      if (updates.subject.length > 120) {
        return res.status(400).json({
          success: false,
          message: "Subject must be 120 characters or fewer."
        });
      }
    }

    if (updates.message !== undefined) {
      if (typeof updates.message !== "string") {
        return res.status(400).json({
          success: false,
          message: "Message must be text."
        });
      }

      updates.message = updates.message.trim();

      if (
        updates.message.length < 10 ||
        updates.message.length > 2000
      ) {
        return res.status(400).json({
          success: false,
          message: "Message must be 10 to 2000 characters."
        });
      }
    }

    if (updates.status !== undefined) {
      if (
        !["new", "read", "replied"].includes(updates.status)
      ) {
        return res.status(400).json({
          success: false,
          message: "Status must be new, read, or replied."
        });
      }
    }

    const updatedContact = await Contact.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    ).select("-__v");

    if (!updatedContact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact message updated successfully.",
      data: updatedContact
    });
  } catch (error) {
    next(error);
  }
});

// DELETE
// DELETE /api/contact/:id
// Admin key required.
router.delete("/:id", requireAdminKey, async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid contact ID."
      });
    }

    const deletedContact = await Contact.findByIdAndDelete(id);

    if (!deletedContact) {
      return res.status(404).json({
        success: false,
        message: "Contact message not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Contact message deleted successfully.",
      data: { id: deletedContact._id }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
