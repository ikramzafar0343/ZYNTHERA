const notificationService = require('../services/notificationService');
const sendResponse = require('../utils/response');

// @desc    Get all notifications for user
// @route   GET /api/v1/notifications
// @access  Private
exports.getNotifications = async (req, res, next) => {
  try {
    const { page, limit, sort } = req.query;
    const result = await notificationService.getNotificationsForUser(req.user.id, { page, limit, sort });

    return sendResponse(res, 200, true, 'Notifications fetched successfully', result.notifications, {
      total: result.total,
      page: result.page,
      pages: result.pages,
    });
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Get unread notifications count
// @route   GET /api/v1/notifications/unread-count
// @access  Private
exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await notificationService.getUnreadCount(req.user.id);
    return sendResponse(res, 200, true, 'Unread count fetched', { count });
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Mark notification as read
// @route   PUT /api/v1/notifications/:id/read
// @access  Private
exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead(req.params.id);
    return sendResponse(res, 200, true, 'Notification marked as read', notification);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/v1/notifications/read-all
// @access  Private
exports.markAllAsRead = async (req, res, next) => {
  try {
    await notificationService.markAllAsRead(req.user.id);
    return sendResponse(res, 200, true, 'All notifications marked as read');
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
