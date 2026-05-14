const express = require('express');
const {
  getAnalyses,
  performAnalysis,
  getAnalysis,
  analyzeEmotion
} = require('../controllers/analysisController');

const router = express.Router();

const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { z } = require('zod');

const analyzeSchema = z.object({
  text: z.union([
    z.string().min(1).max(5000),
    z.object({ text: z.string().min(1).max(5000) }),
  ]),
});

router.use(protect);

router.route('/')
  .get(getAnalyses)
  .post(performAnalysis);

router.post('/emotion', validate({ body: analyzeSchema }), analyzeEmotion);

router.route('/:id')
  .get(getAnalysis);

module.exports = router;
