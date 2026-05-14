const User = require('../models/User');
const Mood = require('../models/Mood');
const EmotionAnalysis = require('../models/EmotionAnalysis');
const Quote = require('../models/Quote');
const sendResponse = require('../utils/response');

// @desc    Update user profile
// @route   PUT /api/v1/users/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const fieldsToUpdate = {
      name: req.body.name,
      email: req.body.email,
      avatar: req.body.avatar
    };

    const user = await User.findByIdAndUpdate(req.user.id, fieldsToUpdate, {
      new: true,
      runValidators: true
    });

    return sendResponse(res, 200, true, 'Profile updated successfully', user);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Update password
// @route   PUT /api/v1/users/password
// @access  Private
exports.updatePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('+password');

    if (!(await user.matchPassword(req.body.currentPassword))) {
      return sendResponse(res, 401, false, 'Current password is incorrect');
    }

    user.password = req.body.newPassword;
    await user.save();

    return sendResponse(res, 200, true, 'Password updated successfully');
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Get dashboard stats for user
// @route   GET /api/v1/users/dashboard-stats
// @access  Private
exports.getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Get latest wellness data
    const latestAnalysis = await EmotionAnalysis.findOne({ user: userId }).sort('-createdAt');
    const latestMoods = await Mood.find({ user: userId }).sort('-date').limit(30);
    const randomQuote = await Quote.aggregate([{ $sample: { size: 1 } }]);
    
    // 1. Calculate Wellness Index (0-100)
    // Formula: Weighted average of sentiment (40%), mood history (40%), and stress inverse (20%)
    let wellnessIndex = 0;
    if (latestAnalysis) {
      const sentimentScore = latestAnalysis.sentiment === 'POSITIVE' ? 100 : (latestAnalysis.sentiment === 'NEUTRAL' ? 60 : 30);
      const stressScore = latestAnalysis.stressLevel === 'LOW' ? 100 : (latestAnalysis.stressLevel === 'MEDIUM' ? 50 : 10);
      
      const moodAvg = latestMoods.length > 0 
        ? (latestMoods.reduce((acc, m) => acc + m.score, 0) / latestMoods.length) * 10 
        : sentimentScore;

      wellnessIndex = Math.round((sentimentScore * 0.4) + (moodAvg * 0.4) + (stressScore * 0.2));
    } else if (latestMoods.length > 0) {
      wellnessIndex = Math.round((latestMoods.reduce((acc, m) => acc + m.score, 0) / latestMoods.length) * 10);
    }

    // 2. Stress Level Percentage
    const stressPercent = latestAnalysis 
      ? (latestAnalysis.stressLevel === 'HIGH' ? 85 : (latestAnalysis.stressLevel === 'MEDIUM' ? 50 : 15))
      : (latestMoods.length > 0 && latestMoods[0].mood === 'STRESSED' ? 70 : 20);

    // 3. Mood Distribution
    const moodCounts = {
      HAPPY: 0, CALM: 0, NEUTRAL: 0, ANXIOUS: 0, STRESSED: 0, SAD: 0
    };
    latestMoods.forEach(m => {
      if (moodCounts.hasOwnProperty(m.mood)) moodCounts[m.mood]++;
    });
    
    const totalMoods = latestMoods.length || 1;
    const moodDistribution = Object.keys(moodCounts).reduce((acc, key) => {
      acc[key.toLowerCase()] = Math.round((moodCounts[key] / totalMoods) * 100);
      return acc;
    }, {});

    // 4. Stability Index
    // Calculated based on mood variance over time
    let stabilityIndex = 0;
    if (latestMoods.length > 1) {
      const scores = latestMoods.map(m => m.score);
      const mean = scores.reduce((a, b) => a + b) / scores.length;
      const variance = scores.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / scores.length;
      stabilityIndex = Math.max(0, Math.round(100 - (variance * 10)));
    } else if (latestMoods.length === 1) {
      stabilityIndex = 100;
    }

    // 5. Mood Trend (Last 7 Days)
    // We want to return exactly 7 points corresponding to the last 7 days
    const moodTrend = new Array(7).fill(5); // Default to neutral (5)
    const now = new Date();
    
    // Group moods by day for the last 7 days
    for (let i = 0; i < 7; i++) {
      const targetDate = new Date(now);
      targetDate.setDate(now.getDate() - i);
      targetDate.setHours(0, 0, 0, 0);
      
      const nextDay = new Date(targetDate);
      nextDay.setDate(targetDate.getDate() + 1);

      const moodsForDay = await Mood.find({
        user: userId,
        date: { $gte: targetDate, $lt: nextDay }
      });

      if (moodsForDay.length > 0) {
        const dayAvg = moodsForDay.reduce((acc, m) => acc + m.score, 0) / moodsForDay.length;
        moodTrend[6 - i] = Math.round(dayAvg);
      } else {
        // If no mood for this day, use the previous day's value or 5
        moodTrend[6 - i] = i < 6 ? moodTrend[6 - i] : 5;
      }
    }

    return sendResponse(res, 200, true, 'Dashboard stats fetched', {
      wellnessIndex,
      stressLevel: stressPercent,
      stabilityIndex,
      moodDistribution,
      latestMood: latestMoods[0] || null,
      moodTrend,
      dailyInsight: randomQuote[0] || { text: "Focus on your wellness today.", author: "ZYNTHERA" },
      aiInsights: latestAnalysis ? latestAnalysis.insights : []
    });
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
