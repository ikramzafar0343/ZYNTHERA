const Message = require('../models/Message');
const { callLLM, classifyCrisisRisk, callLocalChatEngine } = require('../services/aiChatService');
const { semanticSearchResources } = require('../services/vectorService');
const crisisService = require('../services/crisisService');
const moodRepository = require('../repositories/moodRepository');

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
    'positive': 8,
    'neutral': 5,
    'negative': 3,
    'severe_negative': 2
  };
  return map[sentiment] || 5;
};

module.exports = (io, socket) => {
  const userMessage = async (data) => {
    const { text, userId } = data;
    
    try {
      const currentUserId = userId || socket.user?.id;
      if (!currentUserId) {
        socket.emit('ai_response', {
          id: `error-${Date.now()}`,
          text: 'Session not found. Please refresh the page and try again.',
          type: 'ai',
          time: new Date().toISOString(),
          meta: { mode: 'fallback', reason: 'session_not_found' },
        });
        return;
      }

      // Save user message
      await Message.create({
        sender: currentUserId,
        text,
        type: 'user'
      });

      // Simulate AI thinking
      socket.emit('ai_typing');
      
      setTimeout(async () => {
        const lowerText = text.toLowerCase();
        let aiText = null;
        let meta = { mode: 'api', reason: null };
        let notice = null;
        
        const responses = {
          stress: [
            "Stress can be really taxing on both mind and body. Have you tried any grounding techniques today?",
            "It sounds like you're carrying a lot right now. Remember to take small breaks when you can.",
            "I'm sorry you're feeling stressed. What's one thing we could focus on together right now?"
          ],
          anxiety: [
            "Anxiety can feel very overwhelming. Let's try a quick breathing exercise together: breathe in for 4, hold for 4, breathe out for 4.",
            "It's okay to feel this way. You're not alone. What's one thing in your immediate surroundings that makes you feel safe?",
            "I understand. When anxiety hits, it's hard to see clearly. Let's take it one step at a time."
          ],
          sadness: [
            "I'm sorry you're feeling down. It's okay to not be okay. I'm here to listen if you want to share more.",
            "Sending you strength. Sadness is a heavy emotion to carry. Be kind to yourself today.",
            "Thank you for being honest about how you feel. What's one small thing that usually brings you a bit of comfort?"
          ],
          happiness: [
            "That's wonderful to hear! I'm glad you're feeling good. What's been the highlight of your day?",
            "It's great to see you in such a positive space! Let's hold onto this feeling.",
            "I'm happy for you! What do you think contributed most to your good mood today?"
          ]
        };

        try {
          const recent = await Message.find({
            $or: [{ sender: currentUserId }, { receiver: currentUserId }],
          })
            .sort('-createdAt')
            .limit(12);

          const history = recent
            .reverse()
            .map((m) => ({
              role: m.type === 'ai' ? 'assistant' : 'user',
              content: m.text,
            }));

          let context = null;
          try {
            const hits = await semanticSearchResources({ query: text, n: 3 });
            if (hits.length) {
              context = hits
                .map((h, i) => {
                  const title = h?.metadata?.title ? String(h.metadata.title) : null;
                  const category = h?.metadata?.category ? String(h.metadata.category) : null;
                  const doc = h?.document ? String(h.document).slice(0, 700) : '';
                  return [`[${i + 1}] ${title || 'Resource'}${category ? ` (${category})` : ''}`, doc].filter(Boolean).join('\n');
                })
                .join('\n\n');
            }
          } catch {
            context = null;
          }

          aiText = await callLLM({ messages: history, context, sessionId: currentUserId });
        } catch (err) {
          aiText = null;
          meta = { mode: 'fallback', reason: err?.status || err?.code || 'llm_error' };
          const msg = String(err?.message || '');
          const provider = String(process.env.LLM_PROVIDER || '').toLowerCase();
          if (/API_KEY is not configured/i.test(msg) || err?.code === 'missing_api_key') {
            notice =
              provider === 'gemini'
                ? 'AI API key is not set. Add GEMINI_API_KEY in backend/.env and restart the backend.'
                : provider === 'deepseek'
                  ? 'AI API key is not set. Add DEEPSEEK_API_KEY in backend/.env and restart the backend.'
                  : provider === 'xai'
                    ? 'AI API key is not set. Add XAI_API_KEY in backend/.env and restart the backend.'
                    : 'AI API key is not set. Add GROQ_API_KEY in backend/.env and restart the backend.';
          } else if (err?.status === 401 || err?.status === 403) {
            if (/credits|licenses/i.test(msg)) {
              notice = 'Your xAI team has no credits/licenses enabled. Add credits in xAI console or switch to GROQ provider.';
            } else {
              notice =
                provider === 'gemini'
                  ? 'Gemini API key is invalid or blocked. Verify GEMINI_API_KEY and that the Gemini API is enabled for the project.'
                  : 'AI API key is missing/invalid or access is denied. Using basic offline responses.';
            }
          } else if (err?.status === 400 && provider === 'gemini' && /api key not valid|invalid api key/i.test(msg)) {
            notice = 'Gemini API key is not valid. Replace GEMINI_API_KEY in backend/.env and restart the backend.';
          } else if (err?.status === 402) {
            notice =
              provider === 'deepseek'
                ? 'DeepSeek balance is insufficient. Add balance/credits to your DeepSeek account.'
                : provider === 'gemini'
                  ? 'Gemini billing/quota is not enabled for this API key/project. Enable billing/quota in Google AI Studio/Google Cloud.'
                  : 'AI account balance/credits are insufficient. Using basic offline responses.';
          } else if (err?.status === 429) {
            notice = 'AI API rate limit/credits exceeded. Using basic offline responses.';
          } else if (err?.status >= 500) {
            notice = 'AI provider is temporarily unavailable. Using basic offline responses.';
          } else {
            if (/model not found/i.test(msg)) {
              notice =
                provider === 'gemini'
                  ? 'AI model is not available. Change GEMINI_MODEL in backend/.env (try gemini-2.0-flash).'
                  : provider === 'deepseek'
                    ? 'AI model is not available. Change DEEPSEEK_MODEL in backend/.env (try deepseek-v4-flash or deepseek-v4-pro).'
                    : 'AI model is not available for your account. Change the model in backend/.env.';
            } else {
              notice = 'AI service is unavailable. Using basic offline responses.';
            }
          }
          if (process.env.NODE_ENV !== 'production') {
            console.error('[Chat] LLM failed, falling back:', err.message, err.status || '', err.code || '');
          }
        }

        if (!aiText) {
          meta = meta?.mode ? meta : { mode: 'fallback', reason: 'no_ai_response' };
          const neutral = [
            "I hear you, and I'm here to support you. Would you like to share a bit more about what's been going on?",
            "Thanks for sharing that with me. What feels most difficult about it right now?",
            "I'm here with you. If you want, we can take this one small step at a time—what's the main concern today?",
            "That sounds like a lot to carry. What would be most helpful for you in this moment—listening, a plan, or a quick calming exercise?",
          ];
          aiText = neutral[Math.floor(Math.random() * neutral.length)];

          if (lowerText.match(/stress|overwhelmed|pressure/)) {
            aiText = responses.stress[Math.floor(Math.random() * responses.stress.length)];
          } else if (lowerText.match(/anxious|worry|panic/)) {
            aiText = responses.anxiety[Math.floor(Math.random() * responses.anxiety.length)];
          } else if (lowerText.match(/sad|depressed|down|unhappy/)) {
            aiText = responses.sadness[Math.floor(Math.random() * responses.sadness.length)];
          } else if (lowerText.match(/happy|good|great|awesome/)) {
            aiText = responses.happiness[Math.floor(Math.random() * responses.happiness.length)];
          }
        }

        try {
          const risk = await classifyCrisisRisk({ text });
          if (risk?.risk_level === 'HIGH') {
            await crisisService.createAlert({
              user: currentUserId,
              severity: 'HIGH',
              triggerReason: `AI detected high risk content in chat: "${String(text || '').slice(0, 160)}..."`,
              status: 'PENDING',
              location: 'Auto-detected',
            });
            io.to(currentUserId.toString()).emit('crisis_alert', {
              riskLevel: 'HIGH',
              reasons: risk.reasons || [],
              time: new Date().toISOString(),
            });
          }
        } catch (err) {
          if (process.env.NODE_ENV !== 'production') {
            console.error('[Chat] crisis classification failed:', err.message);
          }
        }

        // Save AI response
        const aiMsg = await Message.create({
          sender: null,
          receiver: currentUserId,
          text: aiText,
          type: 'ai'
        });

        // Automatically update Mood Tracker based on chat interaction
        try {
          const aiEngineResult = await callLocalChatEngine({
            sessionId: currentUserId,
            message: text,
          });

          if (aiEngineResult) {
            await moodRepository.create({
              user: currentUserId,
              mood: mapEmotionToMood(aiEngineResult.emotion),
              score: mapSentimentToScore(aiEngineResult.sentiment),
              note: `Chat interaction: ${text.slice(0, 50)}${text.length > 50 ? '...' : ''}`,
              triggers: [aiEngineResult.intent, aiEngineResult.emotion].filter(Boolean),
              date: new Date()
            });
          }
        } catch (moodErr) {
          if (process.env.NODE_ENV !== 'production') {
            console.error('[Chat] Failed to auto-update mood:', moodErr.message);
          }
        }
        
        socket.emit('ai_response', {
          id: aiMsg._id,
          text: aiText,
          type: 'ai',
          time: aiMsg.createdAt,
          meta,
          notice,
        });
      }, 1500);
    } catch (err) {
      console.error('Chat error:', err);
      socket.emit('ai_response', {
        id: `error-${Date.now()}`,
        text: 'Something went wrong while sending your message. Please try again.',
        type: 'ai',
        time: new Date().toISOString(),
        meta: { mode: 'fallback', reason: 'server_error' },
      });
    }
  };

  socket.on('user_message', userMessage);
};
