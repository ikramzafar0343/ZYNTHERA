const moodService = require('../services/moodService');
const sendResponse = require('../utils/response');

// @desc    Get all moods for current user
// @route   GET /api/v1/moods
// @access  Private
exports.getMoods = async (req, res, next) => {
  try {
    const { page, limit, sort } = req.query;
    const result = await moodService.getMoodsForUser(req.user.id, { page, limit, sort });

    return sendResponse(res, 200, true, 'Moods fetched successfully', result.moods, {
      total: result.total,
      page: result.page,
      pages: result.pages,
    });
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Log a new mood
// @route   POST /api/v1/moods
// @access  Private
exports.logMood = async (req, res, next) => {
  try {
    const mood = await moodService.logMood(req.user.id, req.body);
    return sendResponse(res, 201, true, 'Mood logged successfully', mood);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Get mood statistics/distribution
// @route   GET /api/v1/moods/stats
// @access  Private
exports.getMoodStats = async (req, res, next) => {
  try {
    const stats = await moodService.getMoodStatsForUser(req.user.id);
    return sendResponse(res, 200, true, 'Mood stats fetched successfully', stats);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
