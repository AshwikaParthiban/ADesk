process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-jest';

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const KnowledgeDocument = require('../models/KnowledgeDocument');
const geminiService = require('../services/ai/geminiService');
const AppError = require('../utils/AppError');

jest.mock('../models/User');
jest.mock('../models/KnowledgeDocument');
jest.mock('../services/ai/geminiService');

const mockUser = {
  _id: '507f1f77bcf86cd799439011',
  name: 'Student User',
  email: 'student@uni.edu',
  role: 'user',
  isActive: true,
};

const token = jwt.sign({ id: mockUser._id, role: 'user' }, process.env.JWT_SECRET, {
  expiresIn: '1h',
});

const mockKnowledgeDocs = (docs) => {
  KnowledgeDocument.find.mockReturnValue({
    lean: jest.fn().mockResolvedValue(docs),
  });
};

describe('AI RAG Troubleshooting API (/api/ai/chat)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    User.findById.mockResolvedValue(mockUser);
  });

  it('validates empty question input with 400', async () => {
    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ question: '' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('falls back to Knowledge Base steps when Gemini API key is missing', async () => {
    geminiService.isGeminiConfigured.mockReturnValue(false);
    mockKnowledgeDocs([
      {
        _id: 'doc1',
        title: 'Campus Wi-Fi Guide',
        category: 'Wi-Fi',
        content: '1. Restart the Wi-Fi adapter on your laptop. 2. Forget the network and reconnect.',
        isPublished: true,
      },
    ]);

    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ question: 'My laptop is not connecting to Wi-Fi.' });

    expect(res.statusCode).toBe(200);
    expect(res.body.fallbackMode).toBe(true);
    expect(res.body.steps.length).toBeGreaterThan(0);
    expect(res.body.sources).toHaveLength(1);
  });

  it('falls back to Knowledge Base steps when Gemini LLM generation fails', async () => {
    geminiService.isGeminiConfigured.mockReturnValue(true);
    mockKnowledgeDocs([
      {
        _id: 'doc1',
        title: 'Campus Wi-Fi Guide',
        category: 'Wi-Fi',
        content: '1. Restart the Wi-Fi adapter and forget the network on your laptop.',
        isPublished: true,
      },
    ]);
    geminiService.generateTroubleshootingAnswer.mockRejectedValue(
      new AppError('AI troubleshooting service is currently unavailable.', 503)
    );

    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ question: 'My laptop is not connecting to Wi-Fi.' });

    expect(res.statusCode).toBe(200);
    expect(res.body.fallbackMode).toBe(true);
    expect(res.body.sources).toHaveLength(1);
  });

  it('honestly reports when no relevant knowledge documents are found', async () => {
    geminiService.isGeminiConfigured.mockReturnValue(true);
    mockKnowledgeDocs([]);

    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ question: 'Completely unknown quantum printer error 999' });

    expect(res.statusCode).toBe(200);
    expect(res.body.noRelevantDocs).toBe(true);
    expect(res.body.shouldEscalate).toBe(true);
    expect(res.body.sources).toEqual([]);
  });

  it('returns grounded AI troubleshooting steps and sources on RAG success', async () => {
    geminiService.isGeminiConfigured.mockReturnValue(true);
    mockKnowledgeDocs([
      {
        _id: 'doc1',
        title: 'Campus Wi-Fi Troubleshooting Guide',
        category: 'Wi-Fi',
        content: '1. Toggle Wi-Fi off and on on your laptop. 2. Forget the CampusNet SSID and reconnect.',
        isPublished: true,
      },
    ]);
    geminiService.generateTroubleshootingAnswer.mockResolvedValue({
      answer: 'Follow the campus Wi-Fi reset steps below.',
      steps: ['Toggle Wi-Fi off and on.', 'Forget CampusNet and reconnect.'],
      suggestedCategory: 'Wi-Fi',
      suggestedPriority: 'Medium',
      shouldEscalate: false,
      escalationReason: '',
    });

    const res = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', `Bearer ${token}`)
      .send({ question: 'My laptop is not connecting to Wi-Fi.' });

    expect(res.statusCode).toBe(200);
    expect(res.body.noRelevantDocs).toBe(false);
    expect(res.body.steps).toHaveLength(2);
    expect(res.body.sources).toHaveLength(1);
    expect(res.body.sources[0].title).toBe('Campus Wi-Fi Troubleshooting Guide');
  });
});
