const Mood = require('../models/Mood');

class MoodRepository {
  async findAllByUserId(userId, options = {}) {
    const { page = 1, limit = 30, sort = '-date' } = options;
    const skip = (page - 1) * limit;

    const query = Mood.find({ user: userId })
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const total = await Mood.countDocuments({ user: userId });

    return {
      moods: await query,
      total,
      page,
      pages: Math.ceil(total / limit),
    };
  }

  async findStatsByUserId(userId) {
    return await Mood.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: '$mood',
          count: { $sum: 1 },
          avgScore: { $avg: '$score' }
        }
      }
    ]);
  }

  async create(moodData) {
    return await Mood.create(moodData);
  }

  async findById(id) {
    return await Mood.findById(id);
  }

  async update(id, updateData) {
    return await Mood.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  }

  async delete(id) {
    return await Mood.findByIdAndDelete(id);
  }
}

module.exports = new MoodRepository();
