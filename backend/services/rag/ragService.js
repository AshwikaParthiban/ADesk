const crypto = require('crypto');
const KnowledgeDocument = require('../../models/KnowledgeDocument');
const geminiService = require('../ai/geminiService');
const { chunkText } = require('./documentProcessor');
const { getCache, setCache } = require('../cache/redisClient');

const RAG_CACHE_TTL_SECONDS = 300;
const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'and', 'or',
  'not', 'my', 'i', 'me', 'we', 'you', 'it', 'this', 'that', 'can', 'cannot',
  'how', 'do', 'does', 'did', 'what', 'why', 'when', 'where', 'unable',
]);

const tokenize = (text) =>
  (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));

const scoreChunk = (queryTokens, title, category, chunkTextValue) => {
  if (queryTokens.length === 0) return 0;
  const titleLower = (title || '').toLowerCase();
  const categoryLower = (category || '').toLowerCase();
  const bodyLower = (chunkTextValue || '').toLowerCase();

  let matched = 0;
  let weightedHits = 0;

  for (const token of queryTokens) {
    const inTitle = titleLower.includes(token);
    const inCategory = categoryLower.includes(token);
    const inBody = bodyLower.includes(token);
    if (inTitle || inCategory || inBody) {
      matched += 1;
      weightedHits += (inTitle ? 2 : 0) + (inCategory ? 1.5 : 0) + (inBody ? 1 : 0);
    }
  }

  if (matched === 0) return 0;
  const coverage = matched / queryTokens.length;
  const densityBonus = Math.min(weightedHits / (queryTokens.length * 3), 1) * 0.35;
  return Number(Math.min(coverage * 0.65 + densityBonus, 1).toFixed(3));
};

const buildKnowledgeFallbackAnswer = (relevantChunks) => {
  const top = relevantChunks[0];
  const rawSteps = (top.text || '')
    .split(/\r?\n|(?<=\.)\s+(?=\d+\.)/)
    .map((line) => line.replace(/^\d+[.)]\s*/, '').trim())
    .filter((line) => line.length > 8)
    .slice(0, 5);

  return {
    answer: `Based on "${top.title}" (${top.category}), follow these troubleshooting steps from the AuraDesk knowledge base:`,
    steps: rawSteps.length > 0 ? rawSteps : [top.text.slice(0, 240)],
    suggestedCategory: top.category || 'Other',
    suggestedPriority: 'Medium',
    shouldEscalate: false,
    escalationReason: '',
    fallbackMode: true,
  };
};

const indexKnowledgeDocument = async (doc) => {
  const chunks = chunkText(doc.content);
  doc.chunkCount = chunks.length;
  doc.vectorIds = [];
  doc.isIndexed = true;

  return {
    indexed: true,
    chunkCount: chunks.length,
  };
};

const removeDocumentVectors = async () => {};

const answerTroubleshootingQuestion = async (question) => {
  const normalized = question.trim().toLowerCase();
  const cacheKey = `kb:rag:${crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 16)}`;

  const cached = await getCache(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  const docs = await KnowledgeDocument.find({ isPublished: true }).lean();
  const queryTokens = tokenize(question);

  const scoredChunks = [];
  for (const doc of docs) {
    const chunks = chunkText(doc.content);
    for (const text of chunks) {
      const score = scoreChunk(queryTokens, doc.title, doc.category, text);
      if (score >= 0.2) {
        scoredChunks.push({
          documentId: String(doc._id),
          title: doc.title || 'Untitled Guide',
          category: doc.category || 'Other',
          text,
          score,
        });
      }
    }
  }

  scoredChunks.sort((a, b) => b.score - a.score);
  const relevantChunks = scoredChunks.slice(0, 4);

  if (relevantChunks.length === 0) {
    return {
      noRelevantDocs: true,
      answer:
        'I could not find any matching troubleshooting documentation in the knowledge base for your issue. Please create a support ticket so a specialist can assist you directly.',
      steps: [
        'Click "Create Ticket" to submit your issue to the AuraDesk support team.',
        'Include any error messages, device model, and steps you already tried.',
      ],
      suggestedCategory: 'Other',
      suggestedPriority: 'Medium',
      shouldEscalate: true,
      escalationReason: 'No relevant troubleshooting guide was found in the knowledge base.',
      sources: [],
      cached: false,
    };
  }

  let aiResult;
  if (geminiService.isGeminiConfigured()) {
    try {
      aiResult = await geminiService.generateTroubleshootingAnswer({
        question,
        retrievedChunks: relevantChunks,
      });
    } catch {
      aiResult = buildKnowledgeFallbackAnswer(relevantChunks);
    }
  } else {
    aiResult = buildKnowledgeFallbackAnswer(relevantChunks);
  }

  const seenSources = new Set();
  const sources = [];
  for (const chunk of relevantChunks) {
    const key = `${chunk.documentId}:${chunk.title}`;
    if (!seenSources.has(key)) {
      seenSources.add(key);
      sources.push({
        documentId: chunk.documentId,
        title: chunk.title,
        category: chunk.category,
        score: chunk.score,
        excerpt: chunk.text.slice(0, 180) + (chunk.text.length > 180 ? '...' : ''),
      });
    }
  }

  const responsePayload = {
    noRelevantDocs: false,
    ...aiResult,
    sources,
    cached: false,
  };

  await setCache(cacheKey, responsePayload, RAG_CACHE_TTL_SECONDS);
  return responsePayload;
};

module.exports = {
  indexKnowledgeDocument,
  removeDocumentVectors,
  answerTroubleshootingQuestion,
};
