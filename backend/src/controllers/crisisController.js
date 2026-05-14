const crisisService = require('../services/crisisService');
const sendResponse = require('../utils/response');

// @desc    Get all crisis alerts
// @route   GET /api/v1/crisis
// @access  Private/Admin
exports.getAlerts = async (req, res, next) => {
  try {
    const { page, limit, sort, status } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const result = await crisisService.getAllAlerts(filter, { page, limit, sort });

    return sendResponse(res, 200, true, 'Crisis alerts fetched successfully', result.alerts, {
      total: result.total,
      page: result.page,
      pages: result.pages,
    });
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Create crisis alert
// @route   POST /api/v1/crisis
// @access  Private
exports.createAlert = async (req, res, next) => {
  try {
    req.body.user = req.user.id;
    const alert = await crisisService.createAlert(req.body);
    return sendResponse(res, 201, true, 'Crisis alert created successfully', alert);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Update alert status
// @route   PUT /api/v1/crisis/:id
// @access  Private/Admin
exports.updateAlert = async (req, res, next) => {
  try {
    const status = String(req.body?.status || '').toUpperCase();
    const update = {
      status,
      resolvedAt: status === 'RESOLVED' ? new Date() : null,
    };
    const alert = await crisisService.updateAlertStatus(req.params.id, update);
    return sendResponse(res, 200, true, 'Alert status updated successfully', alert);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
