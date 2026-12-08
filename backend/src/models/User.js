const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    profile: {
      role: { type: String, trim: true, default: 'Freelancer / Developer' },
      company: { type: String, trim: true, default: '' },
      bio: { type: String, trim: true, maxlength: 500, default: '' },
      defaultUseLlm: { type: Boolean, default: true },
    },
    resetPasswordTokenHash: { type: String, select: false, default: null },
    resetPasswordExpiresAt: { type: Date, select: false, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
