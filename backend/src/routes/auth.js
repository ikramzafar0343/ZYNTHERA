const express = require('express');
const {
  register,
  login,
  getMe,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');

const router = express.Router();

const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(6).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(128),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10),
});

const forgotSchema = z.object({
  email: z.string().trim().email().max(120),
});

const resetSchema = z.object({
  password: z.string().min(6).max(128),
});

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     responses:
 *       201:
 *         description: User registered successfully
 */
router.post('/register', validate({ body: registerSchema }), register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Login a user
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Login successful
 */
router.post('/login', validate({ body: loginSchema }), login);
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);
router.post('/refresh-token', validate({ body: refreshSchema }), refreshToken);
router.post('/forgotpassword', validate({ body: forgotSchema }), forgotPassword);
router.put('/resetpassword/:resettoken', validate({ body: resetSchema }), resetPassword);

module.exports = router;
