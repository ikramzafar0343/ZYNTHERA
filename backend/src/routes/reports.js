const express = require('express');
const { getReport } = require('../controllers/reportController');
const router = express.Router();
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getReport);

module.exports = router;
