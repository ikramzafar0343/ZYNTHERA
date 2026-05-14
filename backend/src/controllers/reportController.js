const Mood = require('../models/Mood');
const EmotionAnalysis = require('../models/EmotionAnalysis');
const sendResponse = require('../utils/response');

// @desc    Get emotional report data
// @route   GET /api/v1/reports
// @access  Private
exports.getReport = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { range = 'weekly' } = req.query;
    
    let startDate = new Date();
    if (range === 'weekly') startDate.setDate(startDate.getDate() - 7);
    else if (range === 'monthly') startDate.setDate(startDate.getDate() - 30);

    const moods = await Mood.find({ user: userId, date: { $gte: startDate } }).sort('date');
    const analyses = await EmotionAnalysis.find({ user: userId, createdAt: { $gte: startDate } }).sort('createdAt');

    // Process data for charts
    const moodTrend = moods.map(m => ({
      date: m.date,
      score: m.score
    }));

    // Calculate metrics
    const avgMood = moods.length > 0 ? moods.reduce((acc, m) => acc + m.score, 0) / moods.length : 0;
    const latestAnalysis = analyses[analyses.length - 1];

    const report = {
      summary: {
        avgMood: Math.round(avgMood * 10),
        stressIndex: latestAnalysis ? latestAnalysis.stressScore * 100 : 45,
        stabilityRating: 82, // Logic can be more complex
        improvement: "+12%",
        riskLevel: "Low Risk"
      },
      moodTrend,
      indicators: latestAnalysis ? latestAnalysis.indicators : { anxiety: 0.3, depression: 0.2, stress: 0.4 }
    };

    return sendResponse(res, 200, true, 'Report fetched', report);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
