const express = require('express');
const mongoose = require('mongoose');
const { getRedisStatus } = require('../services/cache/redisClient');
const { isGeminiConfigured } = require('../services/ai/geminiService');

const router = express.Router();

router.get('/', (req, res) => {
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'auradesk-backend',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    redis: getRedisStatus(),
    ai: {
      geminiConfigured: isGeminiConfigured(),
    },
  });
});

module.exports = router;
