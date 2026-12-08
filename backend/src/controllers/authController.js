const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

function signToken(userId) {
  return jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    profile: user.profile,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, company } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    profile: {
      role: role || 'Freelancer / Developer',
      company: company || '',
    },
  });

  const token = signToken(user._id);
  res.status(201).json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signToken(user._id);
  res.status(200).json({
    success: true,
    token,
    user: sanitizeUser(user),
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

const updateMe = asyncHandler(async (req, res) => {
  const { name, profile } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (typeof name === 'string' && name.trim().length >= 2) {
    user.name = name.trim();
  }
  if (profile && typeof profile === 'object') {
    user.profile = {
      role: profile.role ?? user.profile.role,
      company: profile.company ?? user.profile.company,
      bio: profile.bio ?? user.profile.bio,
      defaultUseLlm:
        typeof profile.defaultUseLlm === 'boolean' ? profile.defaultUseLlm : user.profile.defaultUseLlm,
    };
  }

  await user.save();
  res.status(200).json({
    success: true,
    user: sanitizeUser(user),
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    return res.status(200).json({
      success: true,
      emailConfigured: false,
      message: 'If an account matches this email, a password reset token has been generated.',
    });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordTokenHash = tokenHash;
  user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  const responsePayload = {
    success: true,
    emailConfigured: false,
    message:
      'SMTP email delivery is not configured in this environment. Use the development reset token below to complete your password reset.',
  };

  if (env.nodeEnv !== 'production') {
    responsePayload.devResetToken = rawToken;
    responsePayload.devResetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
  }

  res.status(200).json(responsePayload);
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt');

  if (!user) {
    throw new AppError('Reset token is invalid or has expired.', 400);
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetPasswordTokenHash = null;
  user.resetPasswordExpiresAt = null;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You can now log in.',
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateMe,
  forgotPassword,
  resetPassword,
};
