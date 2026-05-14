const crisisRepository = require('../repositories/crisisRepository');

class CrisisService {
  async getAllAlerts(filter, options) {
    return await crisisRepository.findAll(filter, options);
  }

  async createAlert(alertData) {
    return await crisisRepository.create(alertData);
  }

  async updateAlertStatus(id, updateData) {
    return await crisisRepository.update(id, updateData);
  }

  async getAlertById(id) {
    return await crisisRepository.findById(id);
  }
}

module.exports = new CrisisService();
