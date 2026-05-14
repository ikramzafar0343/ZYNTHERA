const EmotionAnalysis = require('../models/EmotionAnalysis');

class AnalysisRepository {
  async findAllByUserId(userId, options = {}) {
    const { page = 1, limit = 10, sort = '-createdAt' } = options;
    const skip = (page - 1) * limit;

    const query = EmotionAnalysis.find({ user: userId })
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await EmotionAnalysis.countDocuments({ user: userId });

    return {
      analyses: await query,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async create(analysisData) {
    return await EmotionAnalysis.create(analysisData);
  }

  async findById(id) {
    return await EmotionAnalysis.findById(id);
  }
}

module.exports = new AnalysisRepository();
