const userService = require('../services/userService');
const sendResponse = require('../utils/response');
const crypto = require('crypto');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const mongoose = require('mongoose');

const isDbUnavailableError = (err) => {
  const msg = String(err?.message || '');
  return (
    mongoose.connection.readyState !== 1 ||
    /buffering timed out/i.test(msg) ||
    /MongoServerSelectionError/i.test(msg) ||
    /ECONNREFUSED|ENOTFOUND|ETIMEDOUT/i.test(msg)
  );
};

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const user = await userService.register(req.body);
    return sendResponse(res, 201, true, 'User registered successfully', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    });
  } catch (err) {
    if (isDbUnavailableError(err)) {
      return sendResponse(
        res,
        503,
        false,
        'Database is unavailable. Check MONGODB_URI (Atlas) and allow your IP in Atlas Network Access.'
      );
    }
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendResponse(res, 400, false, 'Please provide an email and password');
  }

  try {
    const { user, accessToken, refreshToken } = await userService.login(email, password);

    return sendResponse(res, 200, true, 'Login successful', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      accessToken,
      refreshToken
    });
  } catch (err) {
    if (isDbUnavailableError(err)) {
      return sendResponse(
        res,
        503,
        false,
        'Database is unavailable. Check MONGODB_URI (Atlas) and allow your IP in Atlas Network Access.'
      );
    }
    return sendResponse(res, 401, false, err.message);
  }
};

// @desc    Get current logged in user
// @route   GET /api/v1/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.user.id);
    return sendResponse(res, 200, true, 'User profile fetched', {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Log user out
// @route   POST /api/v1/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  try {
    // Optionally clear refresh token from DB
    const user = await userService.getUserById(req.user.id);
    user.refreshToken = null;
    await user.save();

    return sendResponse(res, 200, true, 'Logged out successfully');
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Refresh access token
// @route   POST /api/v1/auth/refresh-token
// @access  Public
exports.refreshToken = async (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return sendResponse(res, 400, false, 'Refresh token is required');
  }

  try {
    const { accessToken, refreshToken: newRefreshToken } = await userService.refreshAccessToken(refreshToken);
    return sendResponse(res, 200, true, 'Token refreshed', { accessToken, refreshToken: newRefreshToken });
  } catch (err) {
    return sendResponse(res, 401, false, 'Invalid refresh token');
  }
};

// @desc    Forgot password
// @route   POST /api/v1/auth/forgotpassword
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  let user;
  try {
    user = await User.findOne({ email: req.body.email });
  } catch (err) {
    if (isDbUnavailableError(err)) {
      return sendResponse(
        res,
        503,
        false,
        'Database is unavailable. Check MONGODB_URI (Atlas) and allow your IP in Atlas Network Access.'
      );
    }
    return sendResponse(res, 400, false, err.message);
  }

  if (!user) {
    return sendResponse(res, 404, false, 'There is no user with that email');
  }

  // Get reset token
  const resetToken = user.getResetPasswordToken();

  await user.save({ validateBeforeSave: false });

  // Create reset url
  const clientUrl = process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`;
  const resetUrl = `${String(clientUrl).replace(/\/$/, '')}/reset-password/${resetToken}`;

  const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;

  try {
    await sendEmail({
      email: user.email,
      subject: 'Password reset token',
      message,
    });

    return sendResponse(res, 200, true, 'Email sent');
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save({ validateBeforeSave: false });

    return sendResponse(res, 500, false, 'Email could not be sent');
  }
};

// @desc    Reset password
// @route   PUT /api/v1/auth/resetpassword/:resettoken
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(req.params.resettoken)
      .digest('hex');

    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return sendResponse(res, 400, false, 'Invalid token');
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return sendResponse(res, 200, true, 'Password reset successful');
  } catch (err) {
    if (isDbUnavailableError(err)) {
      return sendResponse(
        res,
        503,
        false,
        'Database is unavailable. Check MONGODB_URI (Atlas) and allow your IP in Atlas Network Access.'
      );
    }
    return sendResponse(res, 400, false, err.message);
  }
};
