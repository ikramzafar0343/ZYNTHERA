const express = require('express');
const { getRecommendations } = require('../controllers/recommendationController');
const router = express.Router();
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getRecommendations);

module.exports = router;
