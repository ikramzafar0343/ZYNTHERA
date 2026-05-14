const express = require('express');
const {
  getMoods,
  logMood,
  getMoodStats
} = require('../controllers/moodController');

const router = express.Router();

const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getMoods)
  .post(logMood);

router.get('/stats', getMoodStats);

module.exports = router;
