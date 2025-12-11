/* global describe, it, before, beforeEach */
// Set environment variables before any imports that might need them
process.env.CACHE_URL = process.env.CACHE_URL || 'localhost';
process.env.CACHE_PORT = process.env.CACHE_PORT || '6379';

// Mock socket.io-emitter to avoid Redis requirement during tests
const noop = () => {};
const mockEmitter = () => {
  const inRoom = () => ({ emit: noop });
  const ofNamespace = () => ({ in: inRoom });
  return { of: ofNamespace, redis: { on: noop } };
};
require.cache[require.resolve('socket.io-emitter')] = { exports: mockEmitter };

import { expect, sandbox } from '../../../test/setup';
import sequelize from '../../lib/database';
import { initializeAssociations } from '../../models/associations';
import User from '../../models/user';
import Poll from '../../models/poll';
import WebPoll from '../../models/web_poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import * as pollHandler from '../../ballot-api-core/controllers/poll/handler';

// Initialize associations for tests
initializeAssociations();

describe('Poll API Endpoints - Integration Tests', () => {
  // Ensure database is synced before tests
  before(async () => {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
  });

  let testUser;
  let testPoll;
  let testWebPoll;
  let testPollQuestion;
  let testPollOptions = [];

  beforeEach(async () => {
    sandbox.restore();

    // Create test user
    testUser = await User.create({
      email: `test-${Date.now()}@example.com`,
      accountName: `test-account-${Date.now()}`,
      password: 'hashed-password',
      salt: 'test-salt',
      active: true
    });

    // Create test poll
    testPoll = await Poll.create({
      userId: testUser.id,
      isActive: true,
      type: 'poll',
      position: 1,
      revision: 1,
      label: 'Test Poll'
    });

    // Create test poll question
    testPollQuestion = await PollQuestion.create({
      pollId: testPoll.id,
      question: 'What is your favorite color?',
      description: 'Please select one option',
      order: 1,
      isDeleted: false
    });

    // Create test poll options
    testPollOptions = await Promise.all([
      PollOption.create({
        questionId: testPollQuestion.id,
        optionText: 'Red',
        order: 1,
        isDeleted: false
      }),
      PollOption.create({
        questionId: testPollQuestion.id,
        optionText: 'Blue',
        order: 2,
        isDeleted: false
      }),
      PollOption.create({
        questionId: testPollQuestion.id,
        optionText: 'Green',
        order: 3,
        isDeleted: false
      })
    ]);

    // Create test web poll
    testWebPoll = await WebPoll.create({
      pollId: testPoll.id,
      userId: testUser.id,
      product: 'poll',
      questions: [{
        id: testPollQuestion.id,
        text: testPollQuestion.question,
        description: testPollQuestion.description,
        order: testPollQuestion.order,
        options: testPollOptions.map((opt) => ({
          id: opt.id,
          text: opt.optionText,
          order: opt.order
        }))
      }],
      votingEnabled: true,
      resultsEnabled: true,
      backgroundName: 'test-background',
      headerImageURI: 'test-header.jpg',
      showCorrectOption: false,
      canSkip: true,
      timeLimit: null,
      correctOptionId: null,
      correctAnswerText: null,
      nextType: null,
      nextPollId: null,
      templateName: 'default',
      storyLinkURL: null,
      storyLinkImage: null,
      storyLinkText: null,
      generalLimit: null,
      callToActionText: null,
      nextLinkButtonTitle: null,
      onPollClosing: null,
      resultsPageText: null,
      callToActionSelectedBackground: null,
      fontId: null,
      isHorizontal: false,
      multiSelect: false,
      questionTextColor: null,
      answerBackgroundColor: null,
      answerTextColor: null,
      cornerStyle: null,
      fontProvider: null,
      stayTunedBackground: null,
      stayTunedTemplate: null
    });
  });

  describe('GET /api/poll/:pollId/settings', () => {
    it('should return poll settings for a valid poll ID', async () => {
      // Test the actual endpoint handler (simulates HTTP request)
      const req = {
        params: { pollId: String(testPoll.id) },
        query: {}
      };
      const res = {
        send: sandbox.stub()
      };

      // Call the handler (this is what the endpoint does)
      await pollHandler.getPollSettings(req, res);

      // Verify response was sent
      expect(res.send).to.have.been.called;

      const response = res.send.getCall(0).args[0];

      // Test response structure (handler returns the view model directly)
      expect(response).to.be.an('object');
      expect(response).to.have.property('templateName');

      console.log('🚀 ~ it ~ response:', response);
    });

    it('should return error for invalid poll ID format', async () => {
      const req = {
        params: { pollId: 'invalid-id' },
        query: {}
      };
      const res = {
        send: sandbox.stub()
      };

      await pollHandler.getPollSettings(req, res);

      expect(res.send).to.have.been.called;
      const response = res.send.getCall(0).args[0];

      // Test error response structure (failure returns BallotError)
      expect(response).to.have.property('id', 'GET_POLL_SETTINGS_BY_ID');
      expect(response).to.have.property('message', 'Missing parameters');
    });

    it('should return error when poll does not exist', async () => {
      const req = {
        params: { pollId: '99999' },
        query: {}
      };
      const res = {
        send: sandbox.stub()
      };

      await pollHandler.getPollSettings(req, res);

      expect(res.send).to.have.been.called;
      const response = res.send.getCall(0).args[0];

      expect(response).to.have.property('id', 'GET_POLL_SETTINGS');
      expect(response).to.have.property('message', 'Failed to get poll data');
    });

    it('should include voteId when voterId query parameter is provided', async () => {
      const voterId = 'test-voter-123';
      const req = {
        params: { pollId: String(testPoll.id) },
        query: { voterId }
      };
      const res = {
        send: sandbox.stub()
      };

      await pollHandler.getPollSettings(req, res);

      expect(res.send).to.have.been.called;
      const response = res.send.getCall(0).args[0];

      expect(response).to.have.property('voteId');
      // voteId should be a string or null
      expect(response.voteId).to.satisfy((val) => val === null || typeof val === 'string');
    });

    it('should return poll data with correct structure', async () => {
      const req = {
        params: { pollId: String(testPoll.id) },
        query: {}
      };
      const res = {
        send: sandbox.stub()
      };

      await pollHandler.getPollSettings(req, res);

      expect(res.send).to.have.been.called;
      const response = res.send.getCall(0).args[0];

      // Verify response structure has basic fields
      expect(response).to.be.an('object');
      expect(response).to.have.property('templateName');
    });
  });

  describe('GET /api/poll/:pollId/results', () => {
    it('should return poll results for a valid poll ID', async () => {
      const req = {
        params: { pollId: String(testPoll.id) },
        query: {}
      };
      const res = {
        send: sandbox.stub()
      };

      await pollHandler.getPollResultsById(req, res);

      // Verify response was sent
      expect(res.send).to.have.been.called;
      const response = res.send.getCall(0).args[0];

      // Results endpoint should return data (structure may vary)
      expect(response).to.exist;
    });

    it('should return error for invalid poll ID format', async () => {
      const req = {
        params: { pollId: 'abc' },
        query: {}
      };
      const res = {
        send: sandbox.stub()
      };

      await pollHandler.getPollResultsById(req, res);

      expect(res.send).to.have.been.called;
      const response = res.send.getCall(0).args[0];

      // Should return error response
      expect(response).to.have.property('id', 'GET_POLL_RESULTS_BY_ID');
    });
  });

  describe('API Response Format Validation', () => {
    it('should return consistent success response format', async () => {
      const req = {
        params: { pollId: String(testPoll.id) },
        query: {}
      };
      const res = {
        send: sandbox.stub()
      };

      await pollHandler.getPollSettings(req, res);

      // Verify res.send was called
      expect(res.send).to.have.been.called;
      const response = res.send.getCall(0).args[0];

      // Verify response exists and is an object
      expect(response).to.be.an('object');
    });

    it('should return consistent error response format', async () => {
      const req = {
        params: { pollId: 'invalid' },
        query: {}
      };
      const res = {
        send: sandbox.stub()
      };

      await pollHandler.getPollSettings(req, res);

      // Verify res.send was called (even for errors)
      expect(res.send).to.have.been.called;
      const response = res.send.getCall(0).args[0];

      // Verify standard error response structure (BallotError)
      expect(response).to.have.property('id');
      expect(response).to.have.property('message');
    });
  });
});
