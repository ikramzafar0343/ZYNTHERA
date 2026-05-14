const notificationRepository = require('../repositories/notificationRepository');

class NotificationService {
  async getNotificationsForUser(userId, options) {
    return await notificationRepository.findAllByUserId(userId, options);
  }

  async getUnreadCount(userId) {
    return await notificationRepository.countUnreadByUserId(userId);
  }

  async markAsRead(id) {
    return await notificationRepository.markAsRead(id);
  }

  async markAllAsRead(userId) {
    return await notificationRepository.markAllAsRead(userId);
  }

  async createNotification(notificationData) {
    return await notificationRepository.create(notificationData);
  }
}

module.exports = new NotificationService();
