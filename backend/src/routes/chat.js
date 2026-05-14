const express = require('express');
const {
  getChatHistory,
  saveMessage,
  transcribeVoice,
  clearChatHistory
} = require('../controllers/chatController');

const router = express.Router();

const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const { z } = require('zod');

const saveMessageSchema = z.object({
  text: z.string().min(1).max(5000),
  type: z.enum(['user', 'ai']).optional(),
  receiver: z.string().optional().nullable(),
});

router.use(protect);

router.get('/history', getChatHistory);
router.delete('/history', clearChatHistory);
router.post('/messages', validate({ body: saveMessageSchema }), saveMessage);
router.post('/transcribe', upload.single('audio'), transcribeVoice);

module.exports = router;
