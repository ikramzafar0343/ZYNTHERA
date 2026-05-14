const Notification = require('../models/Notification');

class NotificationRepository {
  async findAllByUserId(userId, options = {}) {
    const { page = 1, limit = 20, sort = '-createdAt' } = options;
    const skip = (page - 1) * limit;

    const query = Notification.find({ user: userId })
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Notification.countDocuments({ user: userId });

    return {
      notifications: await query,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async countUnreadByUserId(userId) {
    return await Notification.countDocuments({ user: userId, isRead: false });
  }

  async markAsRead(id) {
    return await Notification.findByIdAndUpdate(id, { isRead: true }, { new: true });
  }

  async markAllAsRead(userId) {
    return await Notification.updateMany({ user: userId, isRead: false }, { isRead: true });
  }

  async create(notificationData) {
    return await Notification.create(notificationData);
  }

  async delete(id) {
    return await Notification.findByIdAndDelete(id);
  }
}

module.exports = new NotificationRepository();
