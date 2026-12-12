const { answerTroubleshootingQuestion } = require('../services/rag/ragService');
const { isGeminiConfigured } = require('../services/ai/geminiService');

const chatWithAssistant = async (req, res, next) => {
  try {
    const { question } = req.body;
    const result = await answerTroubleshootingQuestion(question);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

const getAiStatus = async (req, res) => {
  res.status(200).json({
    success: true,
    geminiConfigured: isGeminiConfigured(),
    ready: true,
    mode: isGeminiConfigured() ? 'gemini-rag' : 'knowledge-base-direct',
  });
};

module.exports = {
  chatWithAssistant,
  getAiStatus,
};
