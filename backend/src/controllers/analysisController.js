const analysisService = require('../services/analysisService');
const sendResponse = require('../utils/response');

// @desc    Get all analyses for user
// @route   GET /api/v1/analysis
// @access  Private
exports.getAnalyses = async (req, res, next) => {
  try {
    const { page, limit, sort } = req.query;
    const result = await analysisService.getAnalysesForUser(req.user.id, { page, limit, sort });

    return sendResponse(res, 200, true, 'Analyses fetched successfully', result.analyses, {
      total: result.total,
      page: result.page,
      pages: result.pages,
    });
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Perform new emotion analysis
// @route   POST /api/v1/analysis
// @access  Private
exports.performAnalysis = async (req, res, next) => {
  try {
    req.body.user = req.user.id;
    const analysis = await analysisService.createAnalysis(req.body);
    return sendResponse(res, 201, true, 'Analysis performed successfully', analysis);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Analyze emotion (alias endpoint used by frontend)
// @route   POST /api/v1/analysis/emotion
// @access  Private
exports.analyzeEmotion = async (req, res, next) => {
  try {
    let { text } = req.body || {};
    
    // Handle case where text might be nested in another object (common in some frontend requests)
    if (text && typeof text === 'object' && text.text) {
      text = text.text;
    }

    if (!text || String(text).trim() === '') {
      return sendResponse(res, 400, false, 'Please provide text for analysis');
    }
    const analysis = await analysisService.createAnalysis({ text: String(text), user: req.user.id });
    return sendResponse(res, 201, true, 'Analysis performed successfully', analysis);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Get single analysis
// @route   GET /api/v1/analysis/:id
// @access  Private
exports.getAnalysis = async (req, res, next) => {
  try {
    const analysis = await analysisService.getAnalysisById(req.params.id);
    if (!analysis || analysis.user.toString() !== req.user.id) {
      return sendResponse(res, 404, false, 'Analysis not found');
    }
    return sendResponse(res, 200, true, 'Analysis fetched successfully', analysis);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
