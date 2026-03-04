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
import PollVoter from '../../models/poll_voter';
import AnalyticsOptionSource from '../../models/analytics_option_source';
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
  let testAnalyticsOptionSource;

  beforeEach(async () => {
    sandbox.restore();

    // Create test user: email: 'test-user@example.com', accountName: 'test-account', password: 'hashed-password', salt: 'test-salt', active: true
    testUser = await User.create({
      email: `test-${Date.now()}@example.com`,
      accountName: `test-account-${Date.now()}`,
      password: 'hashed-password',
      salt: 'test-salt',
      active: true
    });

    // Create test poll: type: 'poll', position: 1, revision: 1, label: 'Test Poll'
    testPoll = await Poll.create({
      userId: testUser.id,
      isActive: true,
      type: 'poll',
      position: 1,
      revision: 1,
      label: 'Test Poll'
    });

    // Create test poll question: What is your favorite color?
    testPollQuestion = await PollQuestion.create({
      pollId: testPoll.id,
      question: 'What is your favorite color?',
      description: 'Please select one option',
      order: 1,
      isDeleted: false
    });

    // Create test poll options: Red, Blue, Green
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

    // Create test analytics option source: Overall: { '1': 10, '2': 20, '3': 30 }
    // associated results: percentages: { '1': 41.67%, '2': 25%, '3': 33.33% }, total: 120 votes
    testAnalyticsOptionSource = await AnalyticsOptionSource.create({
      pollId: testPoll.id,
      Overall: {
        '1': 50,
        '2': 30,
        '3': 40
      },
      WEB: {
        '1': 20,
        '2': 20,
        '3': 30
      },
      SMS: {
        '1': 30,
        '2': 10,
        '3': 10
      }
    });

    // Create test poll voters for corresponding analytics option source: optionId: 1, optionId: 2, optionId: 3: 120 votes total: WEB source: 70 votes, SMS source: 50 votes
    // create 70 votes for WEB source
    for (let i = 0; i < 70; i++) {
      await PollVoter.create({
        pollId: testPoll.id,
        // Randomly assign an optionId between 1 and 3 for this test vote
        optionId: Math.floor(Math.random() * 3) + 1,
        source: 'WEB'
      });
    }
    // create 50 votes for SMS source
    for (let i = 0; i < 50; i++) {
      await PollVoter.create({
        pollId: testPoll.id,
        // Randomly assign an optionId between 1 and 3 for this test vote
        optionId: Math.floor(Math.random() * 3) + 1,
        source: 'SMS'
      });
    }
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
      expect(response).to.have.property('percentages');
      expect(response).to.have.property('total');
      expect(response.percentages).to.be.an('object');
      expect(response.total).to.be.a('number');
      expect(response.percentages['1']).to.be.a('number');
      expect(response.percentages['2']).to.be.a('number');
      expect(response.percentages['3']).to.be.a('number');
      expect(response.percentages['1']).to.be.equal(41.67);
      expect(response.percentages['2']).to.be.equal(25);
      expect(response.percentages['3']).to.be.equal(33.33);
      expect(response.total).to.be.equal(120);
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
