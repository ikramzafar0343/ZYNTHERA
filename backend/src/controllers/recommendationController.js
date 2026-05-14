const EmotionAnalysis = require('../models/EmotionAnalysis');
const Mood = require('../models/Mood');
const Resource = require('../models/Resource');
const sendResponse = require('../utils/response');

const clamp01 = (n) => Math.max(0, Math.min(1, Number(n) || 0));

const pickFocus = (analysis) => {
  const indicators = analysis?.indicators || {};
  const anxiety = clamp01(indicators.anxiety);
  const depression = clamp01(indicators.depression);
  const stress = clamp01(indicators.stress);
  const stressLevel = String(analysis?.stressLevel || '').toUpperCase();

  const scores = [
    { key: 'stress', score: stressLevel === 'HIGH' ? 1 : stressLevel === 'MEDIUM' ? 0.6 : stress },
    { key: 'anxiety', score: anxiety },
    { key: 'depression', score: depression },
  ].sort((a, b) => b.score - a.score);

  return scores[0]?.key || 'stress';
};

const baseTasks = (focusKey) => {
  if (focusKey === 'anxiety') {
    return [
      { title: 'Grounding (5-4-3-2-1)', category: 'Anxiety', description: 'Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.', icon: 'FiCompass', color: 'purple', duration: '5 min', priority: 'High' },
      { title: 'Box Breathing', category: 'Meditation', description: 'Inhale 4 • hold 4 • exhale 4 • hold 4. Repeat for 4 rounds.', icon: 'FiWind', color: 'blue', duration: '4 min', priority: 'High' },
      { title: 'Worry Dump Journal', category: 'Mindfulness', description: 'Write worries for 3 minutes. Then list 1 small next step you can do today.', icon: 'FiEdit3', color: 'indigo', duration: '5 min', priority: 'Medium' },
    ];
  }
  if (focusKey === 'depression') {
    return [
      { title: '2-Minute Start', category: 'Self-Care', description: 'Pick one tiny action (shower, water, tidy desk) and do it for 2 minutes.', icon: 'FiPlay', color: 'emerald', duration: '2 min', priority: 'High' },
      { title: 'Sunlight + Walk', category: 'Wellness', description: 'Step outside and walk slowly. Focus on breathing and body sensations.', icon: 'FiSun', color: 'blue', duration: '10 min', priority: 'Medium' },
      { title: 'Reach Out Script', category: 'Self-Care', description: 'Message someone: “Hey, I’m not feeling great. Can we talk for 5 minutes?”', icon: 'FiMessageCircle', color: 'indigo', duration: '1 min', priority: 'Medium' },
    ];
  }
  return [
    { title: 'Quick De-Stress', category: 'Mindfulness', description: 'Relax shoulders, unclench jaw, slow your exhale. Repeat 6 times.', icon: 'FiZap', color: 'blue', duration: '3 min', priority: 'High' },
    { title: 'Progressive Muscle Relaxation', category: 'Meditation', description: 'Tense then release each muscle group from feet to face.', icon: 'FiActivity', color: 'purple', duration: '8 min', priority: 'Medium' },
    { title: 'Plan One Next Step', category: 'Work-Life', description: 'Write 3 tasks. Pick the easiest and start for 5 minutes only.', icon: 'FiCheckCircle', color: 'indigo', duration: '5 min', priority: 'Medium' },
  ];
};

const mapResourceToRec = (r, idx) => {
  const color = idx % 4 === 0 ? 'blue' : idx % 4 === 1 ? 'purple' : idx % 4 === 2 ? 'emerald' : 'indigo';
  const obj = typeof r?.toObject === 'function' ? r.toObject() : r;
  const resource = {
    id: String(obj._id),
    title: obj.title,
    category: obj.category,
    type: obj.type,
    duration: obj.duration,
    thumbnail: obj.thumbnail || obj.image || '',
    image: obj.image || '',
    description: obj.description || obj.content || '',
    content: obj.content || '',
    url: obj.url || '',
    author: obj.author || '',
    status: obj.status || '',
    createdAt: obj.createdAt,
  };
  return {
    id: String(r._id),
    title: r.title,
    category: r.category,
    description: r.type ? `${r.type} • ${r.duration}` : r.duration,
    icon: 'FiBookOpen',
    color,
    duration: r.duration || '5 min',
    priority: 'Medium',
    resourceId: String(r._id),
    resource,
  };
};

// @desc    Get personalized recommendations
// @route   GET /api/v1/recommendations
// @access  Private
exports.getRecommendations = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const latestAnalysis = await EmotionAnalysis.findOne({ user: userId }).sort('-createdAt');
    const recentMoods = await Mood.find({ user: userId }).sort('-createdAt').limit(14);

    const moodSummary = recentMoods
      .slice()
      .reverse()
      .map((m) => ({ score: m.score, mood: m.mood, note: m.note || '', createdAt: m.createdAt }))
      .slice(-14);

    const candidateCategories = (() => {
      const emotion = String(latestAnalysis?.primaryEmotion || '').toLowerCase();
      if (emotion.includes('fear') || emotion.includes('anxiety')) return ['Anxiety', 'Mindfulness', 'Meditation'];
      if (emotion.includes('sad')) return ['Self-Care', 'Wellness', 'Therapy'];
      if (emotion.includes('anger') || emotion.includes('disgust')) return ['Mindfulness', 'Work-Life', 'Meditation'];
      if (emotion.includes('joy')) return ['Wellness', 'Mindfulness', 'Self-Care'];
      return ['Mindfulness', 'Wellness', 'Self-Care', 'Meditation', 'Sleep', 'Focus'];
    })();

    const primaryResources = await Resource.find({ status: 'Published', category: { $in: candidateCategories } })
      .sort('-views')
      .limit(8);

    const focusKey = pickFocus(latestAnalysis);
    const tasks = baseTasks(focusKey).map((t, i) => ({
      id: `task-${focusKey}-${i + 1}`,
      ...t,
    }));
    const selected = primaryResources.slice(0, 5);

    if (selected.length < 5) {
      const excludeIds = selected.map((r) => r._id);
      const fallback = await Resource.find({
        status: 'Published',
        ...(excludeIds.length ? { _id: { $nin: excludeIds } } : {}),
      })
        .sort('-views')
        .limit(5 - selected.length);
      selected.push(...fallback);
    }

    const resourceRecs = selected.slice(0, 5).map(mapResourceToRec);

    const recommendations = [...tasks, ...resourceRecs].slice(0, 8);

    return sendResponse(res, 200, true, 'Recommendations fetched', recommendations);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
