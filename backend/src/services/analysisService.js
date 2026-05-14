const analysisRepository = require('../repositories/analysisRepository');
const moodRepository = require('../repositories/moodRepository');
const crisisService = require('./crisisService');
const { classifyCrisisRisk, callLocalChatEngine } = require('./aiChatService');

let emotionPipelinePromise = null;

const getEmotionPipeline = async () => {
  if (emotionPipelinePromise) return emotionPipelinePromise;
  emotionPipelinePromise = (async () => {
    try {
      const { pipeline } = await import('@xenova/transformers');
      return await pipeline('text-classification', 'j-hartmann/emotion-english-distilroberta-base', {
        topk: 7,
      });
    } catch (err) {
      console.error('[Analysis] Failed to load local emotion pipeline:', err.message);
      return null;
    }
  })();
  return emotionPipelinePromise;
};

const normalizeLabel = (label) => {
  const raw = String(label || '').trim().toLowerCase();
  if (!raw) return 'neutral';
  return raw;
};

const computeDerivedSignals = (ranked) => {
  const byLabel = new Map(ranked.map((r) => [normalizeLabel(r.label), Number(r.score) || 0]));
  const joy = byLabel.get('joy') || 0;
  const neutral = byLabel.get('neutral') || 0;
  const sadness = byLabel.get('sadness') || 0;
  const fear = byLabel.get('fear') || 0;
  const anger = byLabel.get('anger') || 0;
  const disgust = byLabel.get('disgust') || 0;
  const surprise = byLabel.get('surprise') || 0;

  const primaryEmotion = ranked?.[0]?.label ? String(ranked[0].label).toLowerCase() : 'neutral';
  const confidence = Number(ranked?.[0]?.score) || 0.5;

  const sentiment = joy >= 0.45 ? 'POSITIVE' : neutral >= 0.45 ? 'NEUTRAL' : 'NEGATIVE';

  const stressScore = Math.min(1, Math.max(0, fear * 0.6 + anger * 0.4));
  const stressLevel = stressScore >= 0.65 ? 'HIGH' : stressScore >= 0.35 ? 'MEDIUM' : 'LOW';

  return {
    primaryEmotion,
    confidence: Number(confidence.toFixed(4)),
    sentiment,
    stressLevel,
    indicators: {
      anxiety: Number(Math.min(1, fear).toFixed(4)),
      depression: Number(Math.min(1, sadness).toFixed(4)),
      stress: Number(stressScore.toFixed(4)),
    },
    raw: {
      joy,
      neutral,
      sadness,
      fear,
      anger,
      disgust,
      surprise,
    },
  };
};

const mapEmotionToMood = (emotion) => {
  const map = {
    'joy': 'HAPPY',
    'calm': 'CALM',
    'neutral': 'NEUTRAL',
    'sadness': 'SAD',
    'fear': 'ANXIOUS',
    'anger': 'STRESSED',
    'loneliness': 'SAD',
    'hopelessness': 'SAD',
    'guilt': 'NEUTRAL'
  };
  return map[emotion] || 'NEUTRAL';
};

const mapSentimentToScore = (sentiment) => {
  const map = {
    'POSITIVE': 8,
    'NEUTRAL': 5,
    'NEGATIVE': 3
  };
  return map[sentiment] || 5;
};

const computeWellnessScore = ({ sentiment, stressLevel, indicators }) => {
  const sentimentScore = sentiment === 'POSITIVE' ? 85 : sentiment === 'NEUTRAL' ? 60 : 35;
  const stressPercent = stressLevel === 'HIGH' ? 85 : stressLevel === 'MEDIUM' ? 55 : 20;
  const stressFromIndicators = Number(indicators?.stress) || 0;
  const indicatorPenalty = Math.round(Math.min(25, stressFromIndicators * 25));
  const score = Math.round((sentimentScore * 0.6) + ((100 - stressPercent) * 0.4)) - indicatorPenalty;
  return Math.max(0, Math.min(100, score));
};

class AnalysisService {
  async getAnalysesForUser(userId, options) {
    return await analysisRepository.findAllByUserId(userId, options);
  }

  async createAnalysis(analysisData) {
    let { text, user } = analysisData;
    
    // Safety check: ensure text is a string even if passed incorrectly to the service
    if (text && typeof text === 'object' && text.text) {
      text = text.text;
    }
    text = String(text || '');

    let derived = null;
    try {
      const pipeline = await getEmotionPipeline();
      if (pipeline) {
        const output = await pipeline(String(text || ''));
        const ranked = Array.isArray(output) ? output : [];
        derived = computeDerivedSignals(ranked);
      } else {
        throw new Error('Local pipeline unavailable');
      }
    } catch (err) {
      // Fallback to local Python AI engine if the JS transformer fails
      try {
        const aiResult = await callLocalChatEngine({
          sessionId: 'analysis-fallback',
          message: text,
        });

        const sentimentMap = {
          'positive': 'POSITIVE',
          'neutral': 'NEUTRAL',
          'negative': 'NEGATIVE',
          'severe_negative': 'NEGATIVE'
        };

        const stressLevelMap = {
          'low': 'LOW',
          'medium': 'MEDIUM',
          'high': 'HIGH',
          'critical': 'HIGH'
        };

        derived = {
          primaryEmotion: aiResult.emotion || 'neutral',
          confidence: aiResult.confidence || 0.8,
          sentiment: sentimentMap[aiResult.sentiment] || 'NEUTRAL',
          stressLevel: stressLevelMap[aiResult.risk_level] || 'LOW',
          indicators: {
            anxiety: aiResult.emotion === 'fear' ? 0.8 : 0.1,
            depression: aiResult.emotion === 'sadness' ? 0.8 : 0.1,
            stress: aiResult.intent === 'stress' ? 0.8 : 0.1,
          },
        };
      } catch (fallbackErr) {
        derived = {
          primaryEmotion: 'neutral',
          confidence: 0.5,
          sentiment: 'NEUTRAL',
          stressLevel: 'LOW',
          indicators: { anxiety: 0, depression: 0, stress: 0 },
        };
      }
    }

    let risk = null;
    try {
      risk = await classifyCrisisRisk({ text });
    } catch {
      risk = null;
    }

    const riskLevel = (risk?.risk_level && typeof risk.risk_level === 'string')
      ? risk.risk_level.toUpperCase()
      : 'LOW';

    const wellnessScore = computeWellnessScore({
      sentiment: derived.sentiment,
      stressLevel: derived.stressLevel,
      indicators: derived.indicators,
    });

    const analysis = await analysisRepository.create({
      ...analysisData,
      primaryEmotion: derived.primaryEmotion,
      confidence: derived.confidence,
      sentiment: derived.sentiment,
      stressLevel: derived.stressLevel,
      riskLevel: ['LOW', 'MEDIUM', 'HIGH'].includes(riskLevel) ? riskLevel : 'LOW',
      wellnessScore,
      indicators: derived.indicators,
      insights: [],
      recommendations: [],
    });

    // Automatically update Mood Tracker based on analysis
    try {
      await moodRepository.create({
        user,
        mood: mapEmotionToMood(derived.primaryEmotion),
        score: mapSentimentToScore(derived.sentiment),
        note: `AI Analysis: ${text.slice(0, 50)}${text.length > 50 ? '...' : ''}`,
        triggers: [derived.primaryEmotion],
        date: new Date()
      });
    } catch (moodErr) {
      console.error('[Analysis] Failed to auto-update mood:', moodErr.message);
    }

    if (risk?.risk_level === 'HIGH') {
      await crisisService.createAlert({
        user,
        severity: 'HIGH',
        triggerReason: `AI detected high risk content in analysis: "${String(text || '').slice(0, 160)}..."`,
        status: 'PENDING',
        location: 'Auto-detected',
      });
    } else if (risk?.risk_level === 'MEDIUM') {
      await crisisService.createAlert({
        user,
        severity: 'MEDIUM',
        triggerReason: `AI detected moderate risk content in analysis: "${String(text || '').slice(0, 160)}..."`,
        status: 'PENDING',
        location: 'Auto-detected',
      });
    }

    return analysis;
  }

  async getAnalysisById(id) {
    return await analysisRepository.findById(id);
  }
}

module.exports = new AnalysisService();
