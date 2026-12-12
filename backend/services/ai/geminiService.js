const { GoogleGenAI } = require('@google/genai');
const config = require('../../config/env');
const AppError = require('../../utils/AppError');
const { TICKET_CATEGORIES, TICKET_PRIORITIES } = require('../../models/Ticket');

const FREE_TIER_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
const REQUEST_TIMEOUT_MS = 20000;

const isGeminiConfigured = () => Boolean(config.geminiApiKey && config.geminiApiKey.trim());

const getClient = () => {
  if (!isGeminiConfigured()) {
    throw new AppError(
      'AI service is not configured. Please set GEMINI_API_KEY in backend/.env.',
      503
    );
  }
  return new GoogleGenAI({ apiKey: config.geminiApiKey });
};

const withTimeout = (promise, ms, label) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new AppError(`${label} timed out. Please try again.`, 504)), ms)
    ),
  ]);

const generateTroubleshootingAnswer = async ({ question, retrievedChunks }) => {
  const ai = getClient();

  const contextBlock = retrievedChunks
    .map(
      (chunk, idx) =>
        `[Source ${idx + 1}: "${chunk.title}" | Category: ${chunk.category}]\n${chunk.text}`
    )
    .join('\n\n---\n\n');

  const prompt = `You are Aura AI, the AuraDesk Support & Troubleshooting Assistant.
Answer the user's technical question strictly using the retrieved knowledge base context below.
Do not invent facts, commands, or policies that are not supported by the context.
If the context only partially addresses the issue, provide the grounded steps and recommend escalating to IT staff via a support ticket.

Retrieved Knowledge Base Context:
${contextBlock}

User Question:
${question}

Respond with valid JSON matching this exact schema:
{
  "answer": "Concise summary of the diagnosis and solution",
  "steps": ["Step 1...", "Step 2..."],
  "suggestedCategory": "One of: ${TICKET_CATEGORIES.join(', ')}",
  "suggestedPriority": "One of: ${TICKET_PRIORITIES.join(', ')}",
  "shouldEscalate": false,
  "escalationReason": "Explain when to create a support ticket if needed"
}`;

  let lastError = null;
  for (const model of FREE_TIER_MODELS) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.2,
            maxOutputTokens: 1024,
          },
        }),
        REQUEST_TIMEOUT_MS,
        'AI response generation'
      );

      const rawText = response?.text || '';
      let parsed;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = {
          answer: rawText || 'Please follow the retrieved troubleshooting guide.',
          steps: [],
          suggestedCategory: retrievedChunks[0]?.category || 'Other',
          suggestedPriority: 'Medium',
          shouldEscalate: false,
          escalationReason: '',
        };
      }

      return {
        answer: parsed.answer || 'Follow the steps below to troubleshoot the issue.',
        steps: Array.isArray(parsed.steps) ? parsed.steps : [],
        suggestedCategory: TICKET_CATEGORIES.includes(parsed.suggestedCategory)
          ? parsed.suggestedCategory
          : retrievedChunks[0]?.category || 'Other',
        suggestedPriority: TICKET_PRIORITIES.includes(parsed.suggestedPriority)
          ? parsed.suggestedPriority
          : 'Medium',
        shouldEscalate: Boolean(parsed.shouldEscalate),
        escalationReason: parsed.escalationReason || '',
      };
    } catch (error) {
      lastError = error;
    }
  }

  if (lastError instanceof AppError) throw lastError;
  if (lastError?.status === 429) {
    throw new AppError('AI provider rate limit exceeded. Please wait and try again.', 429);
  }
  throw new AppError('AI troubleshooting service is currently unavailable.', 503);
};

module.exports = {
  isGeminiConfigured,
  generateTroubleshootingAnswer,
};
