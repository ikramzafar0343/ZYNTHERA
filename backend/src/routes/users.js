const express = require('express');
const {
  updateProfile,
  updatePassword,
  getDashboardStats,
} = require('../controllers/userController');

const router = express.Router();

const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.put('/profile', updateProfile);
router.put('/password', updatePassword);
router.get('/dashboard-stats', getDashboardStats);
router.post('/avatar', upload.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload a file' });
  }
  res.status(200).json({
    success: true,
    data: {
      url: req.file.path,
    },
  });
});

// Admin only routes
// (Now handled in admin routes)

module.exports = router;
