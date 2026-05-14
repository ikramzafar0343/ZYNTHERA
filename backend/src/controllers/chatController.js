const Message = require('../models/Message');
const sendResponse = require('../utils/response');
const path = require('path');
const fs = require('fs/promises');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

const sanitizeLegacyText = (text) => {
  if (typeof text !== 'string') return text;
  return text
    .replace(/^AI engine is running in offline fallback mode \(OpenAI call failed\)\.\s*/i, '')
    .replace(/^AI service is unavailable\.\s*/i, '')
    .trim();
};

// @desc    Get chat history
// @route   GET /api/v1/chat/history
// @access  Private
exports.getChatHistory = async (req, res, next) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id }
      ]
    }).sort('createdAt');

    const cleaned = messages.map((m) => {
      const obj = typeof m.toObject === 'function' ? m.toObject() : m;
      return { ...obj, text: sanitizeLegacyText(obj.text) };
    });

    return sendResponse(res, 200, true, 'Chat history fetched', cleaned);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Save a message
// @route   POST /api/v1/chat/messages
// @access  Private
exports.saveMessage = async (req, res, next) => {
  try {
    const { text, type, receiver } = req.body;
    const message = await Message.create({
      sender: req.user.id,
      receiver: receiver ? String(receiver) : null,
      text: String(text || ''),
      type: type || 'user'
    });

    return sendResponse(res, 201, true, 'Message saved', message);
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};

// @desc    Transcribe voice input using whisper.cpp (local)
// @route   POST /api/v1/chat/transcribe
// @access  Private
exports.transcribeVoice = async (req, res, next) => {
  try {
    const audioPath = req.file?.path;
    if (!audioPath) return sendResponse(res, 400, false, 'Audio file is required (field: audio)');

    const bin = process.env.WHISPER_CPP_BIN;
    const model = process.env.WHISPER_CPP_MODEL;
    if (!bin || !model) {
      return sendResponse(res, 500, false, 'Whisper.cpp is not configured (WHISPER_CPP_BIN, WHISPER_CPP_MODEL)');
    }

    const outBase = path.join(path.dirname(audioPath), path.basename(audioPath) + '.whisper');
    const args = ['-m', model, '-f', audioPath, '-otxt', '-of', outBase];

    await execFileAsync(bin, args, { windowsHide: true, timeout: 5 * 60 * 1000 });

    const txtPath = `${outBase}.txt`;
    const transcript = await fs.readFile(txtPath, 'utf8').catch(() => '');
    const cleaned = String(transcript || '').trim();
    if (!cleaned) return sendResponse(res, 500, false, 'Transcription failed');

    return sendResponse(res, 200, true, 'Transcription complete', { text: cleaned });
  } catch (err) {
    return sendResponse(res, 500, false, err.message || 'Transcription error');
  }
};

// @desc    Clear chat history
// @route   DELETE /api/v1/chat/history
// @access  Private
exports.clearChatHistory = async (req, res, next) => {
  try {
    await Message.deleteMany({
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id }
      ]
    });

    return sendResponse(res, 200, true, 'Chat history cleared');
  } catch (err) {
    return sendResponse(res, 400, false, err.message);
  }
};
