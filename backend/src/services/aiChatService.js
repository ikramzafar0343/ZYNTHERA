const createAbortSignal = (timeoutMs) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  controller.signal.addEventListener('abort', () => clearTimeout(timeout), { once: true });
  return controller.signal;
};

const callLocalChatEngine = async ({ sessionId, userId, message }) => {
  const baseUrl = process.env.AI_ENGINE_URL || 'http://localhost:8001';
  const internalToken = process.env.AI_ENGINE_INTERNAL_TOKEN;
  
  if (!internalToken) {
    const error = new Error('AI_ENGINE_INTERNAL_TOKEN is not configured');
    error.status = 500;
    error.code = 'missing_internal_token';
    throw error;
  }

  const response = await fetch(`${baseUrl.replace(/\/$/, '')}/api/v1/chat/message`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Internal-Token': internalToken,
    },
    body: JSON.stringify({
      session_id: String(sessionId),
      user_id: userId ? String(userId) : null,
      message: String(message || ''),
    }),
    signal: createAbortSignal(15000),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    const error = new Error(text || `Local AI engine failed with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return await response.json();
};

/**
 * Compatibility layer for legacy callLLM
 */
const callLLM = async ({ messages, context, sessionId }) => {
  // Use the last message as the prompt
  const lastMessage = messages[messages.length - 1];
  const text = lastMessage ? lastMessage.content : '';
  const sid = sessionId || 'legacy-session';

  const result = await callLocalChatEngine({
    sessionId: sid,
    message: text,
  });

  return result.response;
};

/**
 * Compatibility layer for legacy classifyCrisisRisk
 */
const classifyCrisisRisk = async ({ text }) => {
  const result = await callLocalChatEngine({
    sessionId: 'crisis-check',
    message: text,
  });

  const level = result.risk_level.toUpperCase();
  // Map 'CRITICAL' to 'HIGH' for legacy alert compatibility
  const mappedLevel = (level === 'CRITICAL' || level === 'HIGH') ? 'HIGH' : level;

  return {
    risk_level: mappedLevel,
    reasons: [result.intent, result.emotion].filter(Boolean),
  };
};

/**
 * Compatibility layer for legacy callLLMChat
 */
const callLLMChat = async ({ messages }) => {
  return await callLLM({ messages });
};

module.exports = {
  callLocalChatEngine,
  callLLM,
  classifyCrisisRisk,
  callLLMChat,
};
