const User = require('../models/User');
const SiteSetting = require('../models/SiteSetting');
const env = require('../config/env');
const { signToken, attachAuthCookie, clearAuthCookie } = require('../utils/generateToken');
const { sanitizeText } = require('../utils/sanitize');

async function register(req, res, next) {
  try {
    const settings = await SiteSetting.findOne({ key: 'global' });
    if (settings && settings.allowRegistrations === false) {
      return res.status(403).json({
        success: false,
        message: 'New user registrations are currently paused by an administrator.',
      });
    }

    const name = sanitizeText(req.body.name, 80);
    const email = sanitizeText(req.body.email, 120).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!name || name.length < 2) {
      return res.status(400).json({ success: false, message: 'Please enter your name (min 2 characters).' });
    }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long.' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }

    const user = await User.create({ name, email, password, lastLoginAt: new Date() });
    const token = signToken(user._id);
    attachAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const email = sanitizeText(req.body.email, 120).toLowerCase();
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been suspended.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signToken(user._id);
    attachAuthCookie(res, token);

    return res.json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
}

async function logout(_req, res) {
  clearAuthCookie(res);
  return res.json({ success: true, message: 'Signed out successfully.' });
}

async function getMe(req, res) {
  return res.json({ success: true, user: req.user.toSafeObject() });
}

async function forgotPassword(req, res) {
  const email = sanitizeText(req.body.email, 120).toLowerCase();
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
  }

  if (!env.emailConfigured) {
    return res.status(503).json({
      success: false,
      emailConfigured: false,
      message:
        'Outbound email delivery (SMTP) is not configured on this UtilityHub instance. To reset a password locally, contact your instance administrator or update the account directly via the Admin Dashboard.',
    });
  }

  return res.json({
    success: true,
    emailConfigured: true,
    message: 'If an account exists for that email address, password reset instructions have been queued.',
  });
}

module.exports = { register, login, logout, getMe, forgotPassword };
