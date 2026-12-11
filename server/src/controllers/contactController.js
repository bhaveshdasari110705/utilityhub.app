const ContactMessage = require('../models/ContactMessage');
const { sanitizeText } = require('../utils/sanitize');

async function submitContact(req, res, next) {
  try {
    const name = sanitizeText(req.body.name, 80);
    const email = sanitizeText(req.body.email, 120).toLowerCase();
    const subject = sanitizeText(req.body.subject, 140);
    const message = sanitizeText(req.body.message, 2000);

    if (!name || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, subject, and message are all required.',
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }

    await ContactMessage.create({ name, email, subject, message });

    return res.status(201).json({
      success: true,
      message: 'Thanks for reaching out! Your message has been recorded for our team.',
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = { submitContact };
