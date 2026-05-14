const express = require('express');
const {
  getAlerts,
  createAlert,
  updateAlert
} = require('../controllers/crisisController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(authorize('ADMIN', 'SUPER_ADMIN', 'THERAPIST'), getAlerts)
  .post(createAlert);

router.route('/:id')
  .put(authorize('ADMIN', 'SUPER_ADMIN', 'THERAPIST'), updateAlert);

module.exports = router;
