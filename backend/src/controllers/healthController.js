const os = require('os');
const sendResponse = require('../utils/response');
const AuditLog = require('../models/AuditLog');

const probe = async (name, url) => {
  const start = Date.now();
  try {
    const res = await fetch(url, { method: 'GET' });
    const ms = Date.now() - start;
    return { name, ok: res.ok, status: res.status, latencyMs: ms };
  } catch (err) {
    const ms = Date.now() - start;
    return { name, ok: false, status: null, latencyMs: ms, error: err.message };
  }
};

const probeWithHeaders = async (name, url, headers) => {
  const start = Date.now();
  try {
    const res = await fetch(url, { method: 'GET', headers });
    const ms = Date.now() - start;
    return { name, ok: res.ok, status: res.status, latencyMs: ms };
  } catch (err) {
    const ms = Date.now() - start;
    return { name, ok: false, status: null, latencyMs: ms, error: err.message };
  }
};

// @desc    Get AI engine health and metrics
// @route   GET /api/v1/admin/health
// @access  Private/Admin
exports.getEngineHealth = async (req, res, next) => {
  try {
    const provider = (process.env.LLM_PROVIDER || 'groq').toLowerCase();
    const groqBase = process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1';
    const xaiBase = process.env.XAI_BASE_URL || 'https://api.x.ai/v1';
    const deepseekBase = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
    const geminiBase = process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta';
    const chromaBase = process.env.CHROMA_URL || 'http://localhost:8000';

    const llmProbe = await (async () => {
      if (provider === 'groq') {
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) return { name: 'llm', ok: false, status: null, latencyMs: 0, error: 'GROQ_API_KEY missing' };
        return await probeWithHeaders('llm', `${groqBase.replace(/\/$/, '')}/models`, { Authorization: `Bearer ${apiKey}` });
      }
      if (provider === 'xai') {
        const apiKey = process.env.XAI_API_KEY;
        if (!apiKey) return { name: 'llm', ok: false, status: null, latencyMs: 0, error: 'XAI_API_KEY missing' };
        return await probeWithHeaders('llm', `${xaiBase.replace(/\/$/, '')}/models`, { Authorization: `Bearer ${apiKey}` });
      }
      if (provider === 'deepseek') {
        const apiKey = process.env.DEEPSEEK_API_KEY;
        if (!apiKey) return { name: 'llm', ok: false, status: null, latencyMs: 0, error: 'DEEPSEEK_API_KEY missing' };
        return await probeWithHeaders('llm', `${deepseekBase.replace(/\/$/, '')}/models`, { Authorization: `Bearer ${apiKey}` });
      }
      if (provider === 'gemini') {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) return { name: 'llm', ok: false, status: null, latencyMs: 0, error: 'GEMINI_API_KEY missing' };
        return await probe('llm', `${geminiBase.replace(/\/$/, '')}/models?key=${encodeURIComponent(apiKey)}`);
      }
      return { name: 'llm', ok: false, status: null, latencyMs: 0, error: `Unsupported LLM_PROVIDER: ${provider}` };
    })();

    const chroma = await probe('chroma', `${chromaBase.replace(/\/$/, '')}/api/v1/heartbeat`);

    const latency = [llmProbe, chroma]
      .filter((p) => typeof p.latencyMs === 'number')
      .reduce((a, p) => a + p.latencyMs, 0);

    const auditLogs = await AuditLog.find({})
      .sort('-createdAt')
      .limit(10)
      .lean();

    const logs = auditLogs.map((l) => ({
      time: new Date(l.createdAt).toLocaleTimeString(),
      msg: `${l.action} ${l.entity}`,
      type: 'info',
    }));

    const status = llmProbe.ok && chroma.ok ? 'OPTIMAL' : llmProbe.ok || chroma.ok ? 'DEGRADED' : 'DOWN';

    const health = {
      latency,
      instances: os.cpus().length,
      uptime: process.uptime(),
      memory: {
        free: os.freemem(),
        total: os.totalmem(),
        usage: Math.round((1 - os.freemem() / os.totalmem()) * 100),
      },
      status,
      provider,
      probes: { llm: llmProbe, chroma },
      logs,
    };

    return sendResponse(res, 200, true, 'Engine health fetched', health);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
