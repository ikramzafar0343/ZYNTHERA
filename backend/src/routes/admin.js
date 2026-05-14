const express = require('express');
const {
  getAnalytics,
  getAllUsers,
  updateUser,
  deleteUser,
  getAllResources,
  upsertResource,
  deleteResource
} = require('../controllers/adminController');
const { getEngineHealth } = require('../controllers/healthController');
const auditLogger = require('../middleware/audit');
const upload = require('../middleware/upload');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('ADMIN', 'SUPER_ADMIN'));

router.get('/analytics', getAnalytics);
router.get('/health', getEngineHealth);
router.get('/users', getAllUsers);
router.put('/users/:id', auditLogger('UPDATE', 'User'), updateUser);
router.delete('/users/:id', auditLogger('DELETE', 'User'), deleteUser);

router.get('/resources', getAllResources);
router.post('/resources', upload.single('image'), auditLogger('CREATE/UPDATE', 'Resource'), upsertResource);
router.delete('/resources/:id', auditLogger('DELETE', 'Resource'), deleteResource);

module.exports = router;
