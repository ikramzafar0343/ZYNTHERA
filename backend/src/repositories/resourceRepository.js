const Resource = require('../models/Resource');

class ResourceRepository {
  async findAll(filter = {}, options = {}) {
    const { page = 1, limit = 10, sort = '-createdAt' } = options;
    const skip = (page - 1) * limit;

    const query = Resource.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Resource.countDocuments(filter);

    return {
      resources: await query,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async findById(id) {
    return await Resource.findById(id);
  }

  async create(resourceData) {
    return await Resource.create(resourceData);
  }

  async update(id, updateData) {
    return await Resource.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  }

  async delete(id) {
    return await Resource.findByIdAndDelete(id);
  }
}

module.exports = new ResourceRepository();
