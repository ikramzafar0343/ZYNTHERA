const CrisisAlert = require('../models/CrisisAlert');

class CrisisRepository {
  async findAll(filter = {}, options = {}) {
    const { page = 1, limit = 10, sort = '-createdAt' } = options;
    const skip = (page - 1) * limit;

    const query = CrisisAlert.find(filter)
      .populate('user', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await CrisisAlert.countDocuments(filter);

    return {
      alerts: await query,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async create(alertData) {
    return await CrisisAlert.create(alertData);
  }

  async update(id, updateData) {
    return await CrisisAlert.findByIdAndUpdate(id, updateData, { new: true });
  }

  async findById(id) {
    return await CrisisAlert.findById(id).populate('user', 'name email');
  }
}

module.exports = new CrisisRepository();
