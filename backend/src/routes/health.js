const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const sendResponse = require('../utils/response');

router.get('/', (req, res) => {
  const healthcheck = {
    uptime: process.uptime(),
    status: 'OK',
    timestamp: new Date(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  };
  
  return sendResponse(res, 200, true, 'Health check successful', healthcheck);
});

module.exports = router;
