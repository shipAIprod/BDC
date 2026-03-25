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
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import PollSetting from '../../models/poll_settings';
import * as createLib from './create';
import * as updateLib from './update';

// Initialize associations for tests
initializeAssociations();

describe('Answer Feedback - Acceptance Criteria', () => {
  before(async () => {
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
  });

  let testUser;
  let testPoll;
  let testQuestion;
  let testOptions;

  beforeEach(async () => {
    sandbox.restore();

    // Clean all tables
    await Promise.all(
      Object.values(sequelize.models).map((model) =>
        model.destroy({ truncate: true, cascade: true })
      )
    );

    // Create test user directly via model
    testUser = await User.create({
      email: `test-${Date.now()}@example.com`,
      accountName: `test-account-${Date.now()}`,
      password: 'hashed-password',
      salt: 'test-salt',
      active: true
    });

    // Create test poll directly via model
    testPoll = await Poll.create({
      userId: testUser.id,
      isActive: true,
      type: 'poll',
      position: 1,
      revision: 1,
      label: 'Test Feedback Poll'
    });

    // Create test question directly via model
    testQuestion = await PollQuestion.create({
      pollId: testPoll.id,
      question: 'What is the capital of France?',
      description: 'Geography question',
      order: 1,
      isDeleted: false
    });

    // Create options (one correct)
    testOptions = await Promise.all([
      PollOption.create({ questionId: testQuestion.id, optionText: 'London', order: 1, isDeleted: false }),
      PollOption.create({ questionId: testQuestion.id, optionText: 'Paris', order: 2, isDeleted: false }),
      PollOption.create({ questionId: testQuestion.id, optionText: 'Berlin', order: 3, isDeleted: false }),
      PollOption.create({ questionId: testQuestion.id, optionText: 'Madrid', order: 4, isDeleted: false })
    ]);
  });

  // ──────────────────────────────────────────────────────────────
  // Organizer Side: Creating engagement with answer feedback
  // ──────────────────────────────────────────────────────────────
  describe('Organizer Side - Creating engagement with feedback', () => {
    it('should save answer feedback fields when creating poll settings with feedback enabled', async () => {
      await createLib.pollSettings({
        pollId: testPoll.id,
        type: 'poll',
        questionId: testQuestion.id,
        sources: { WEB: true },
        textReply: 'Thanks',
        WEB: {
          answerFeedbackEnabled: true,
          correctAnswerFeedback: 'Great job! Paris is correct.',
          incorrectAnswerFeedback: 'Sorry, the correct answer is Paris.',
          answerFeedbackURL: 'https://example.com/paris',
          answerFeedbackURLLabel: 'Learn more about Paris',
          selectedTemplate: 'nextGen',
          showCorrectOption: true,
          correctAnswerText: 'Paris',
          correctOptionPoints: 10,
          resultsEnabled: true
        }
      }, testUser.id);

      const settings = await PollSetting.findOne({ where: { pollId: testPoll.id } });
      expect(settings).to.not.be.null;
      expect(settings.WEBAnswerFeedbackEnabled).to.equal(true);
      expect(settings.WEBCorrectAnswerFeedback).to.equal('Great job! Paris is correct.');
      expect(settings.WEBIncorrectAnswerFeedback).to.equal('Sorry, the correct answer is Paris.');
      expect(settings.WEBAnswerFeedbackURL).to.equal('https://example.com/paris');
      expect(settings.WEBAnswerFeedbackURLLabel).to.equal('Learn more about Paris');
    });

    it('should save feedback as disabled when toggle is off', async () => {
      await createLib.pollSettings({
        pollId: testPoll.id,
        type: 'poll',
        questionId: testQuestion.id,
        sources: { WEB: true },
        textReply: 'Thanks',
        WEB: {
          answerFeedbackEnabled: false,
          correctAnswerFeedback: null,
          incorrectAnswerFeedback: null,
          answerFeedbackURL: null,
          answerFeedbackURLLabel: null,
          selectedTemplate: 'nextGen'
        }
      }, testUser.id);

      const settings = await PollSetting.findOne({ where: { pollId: testPoll.id } });
      expect(settings.WEBAnswerFeedbackEnabled).to.equal(false);
      expect(settings.WEBCorrectAnswerFeedback).to.be.null;
      expect(settings.WEBIncorrectAnswerFeedback).to.be.null;
      expect(settings.WEBAnswerFeedbackURL).to.be.null;
      expect(settings.WEBAnswerFeedbackURLLabel).to.be.null;
    });

    it('should save feedback with URL and label as optional (only messages)', async () => {
      await createLib.pollSettings({
        pollId: testPoll.id,
        type: 'poll',
        questionId: testQuestion.id,
        sources: { WEB: true },
        textReply: 'Thanks',
        WEB: {
          answerFeedbackEnabled: true,
          correctAnswerFeedback: 'Correct!',
          incorrectAnswerFeedback: 'Wrong answer.',
          answerFeedbackURL: null,
          answerFeedbackURLLabel: null,
          selectedTemplate: 'nextGen'
        }
      }, testUser.id);

      const settings = await PollSetting.findOne({ where: { pollId: testPoll.id } });
      expect(settings.WEBAnswerFeedbackEnabled).to.equal(true);
      expect(settings.WEBCorrectAnswerFeedback).to.equal('Correct!');
      expect(settings.WEBIncorrectAnswerFeedback).to.equal('Wrong answer.');
      expect(settings.WEBAnswerFeedbackURL).to.be.null;
      expect(settings.WEBAnswerFeedbackURLLabel).to.be.null;
    });

    it('should store feedback values as-is when feedback is disabled (client responsibility to null them)', async () => {
      await createLib.pollSettings({
        pollId: testPoll.id,
        type: 'poll',
        questionId: testQuestion.id,
        sources: { WEB: true },
        textReply: 'Thanks',
        WEB: {
          answerFeedbackEnabled: false,
          correctAnswerFeedback: 'This should be stored',
          incorrectAnswerFeedback: 'This too',
          answerFeedbackURL: 'https://example.com',
          answerFeedbackURLLabel: 'Link',
          selectedTemplate: 'nextGen'
        }
      }, testUser.id);

      const settings = await PollSetting.findOne({ where: { pollId: testPoll.id } });
      expect(settings.WEBAnswerFeedbackEnabled).to.equal(false);
      // Backend stores what it receives; client should send null when disabled
      expect(settings.WEBCorrectAnswerFeedback).to.equal('This should be stored');
      expect(settings.WEBIncorrectAnswerFeedback).to.equal('This too');
    });
  });

  // ──────────────────────────────────────────────────────────────
  // Organizer Side: Editing engagement with answer feedback
  // ──────────────────────────────────────────────────────────────
  describe('Organizer Side - Editing engagement with feedback', () => {
    beforeEach(async () => {
      // Create initial poll settings without feedback
      await createLib.pollSettings({
        pollId: testPoll.id,
        type: 'poll',
        questionId: testQuestion.id,
        sources: { WEB: true },
        textReply: 'Thanks',
        WEB: {
          answerFeedbackEnabled: false,
          selectedTemplate: 'nextGen'
        }
      }, testUser.id);
    });

    it('should enable answer feedback when updating poll settings', async () => {
      await updateLib.pollSettings(testPoll.id, {
        sources: { WEB: true },
        textReply: 'Thanks',
        WEB: {
          answerFeedbackEnabled: true,
          correctAnswerFeedback: 'Well done!',
          incorrectAnswerFeedback: 'Try again!',
          answerFeedbackURL: 'https://example.com/learn',
          answerFeedbackURLLabel: 'Learn more',
          selectedTemplate: 'nextGen',
          showCorrectOption: true
        }
      });

      const settings = await PollSetting.findOne({ where: { pollId: testPoll.id } });
      expect(settings.WEBAnswerFeedbackEnabled).to.equal(true);
      expect(settings.WEBCorrectAnswerFeedback).to.equal('Well done!');
      expect(settings.WEBIncorrectAnswerFeedback).to.equal('Try again!');
      expect(settings.WEBAnswerFeedbackURL).to.equal('https://example.com/learn');
      expect(settings.WEBAnswerFeedbackURLLabel).to.equal('Learn more');
    });

    it('should disable answer feedback when updating poll settings', async () => {
      // First enable it
      await updateLib.pollSettings(testPoll.id, {
        sources: { WEB: true },
        textReply: 'Thanks',
        WEB: {
          answerFeedbackEnabled: true,
          correctAnswerFeedback: 'Correct!',
          incorrectAnswerFeedback: 'Wrong!',
          answerFeedbackURL: 'https://example.com',
          answerFeedbackURLLabel: 'Link',
          selectedTemplate: 'nextGen'
        }
      });

      // Then disable it
      await updateLib.pollSettings(testPoll.id, {
        sources: { WEB: true },
        textReply: 'Thanks',
        WEB: {
          answerFeedbackEnabled: false,
          correctAnswerFeedback: null,
          incorrectAnswerFeedback: null,
          answerFeedbackURL: null,
          answerFeedbackURLLabel: null,
          selectedTemplate: 'nextGen'
        }
      });

      const settings = await PollSetting.findOne({ where: { pollId: testPoll.id } });
      expect(settings.WEBAnswerFeedbackEnabled).to.equal(false);
      expect(settings.WEBCorrectAnswerFeedback).to.be.null;
      expect(settings.WEBIncorrectAnswerFeedback).to.be.null;
      expect(settings.WEBAnswerFeedbackURL).to.be.null;
      expect(settings.WEBAnswerFeedbackURLLabel).to.be.null;
    });

    it('should update feedback messages independently', async () => {
      await updateLib.pollSettings(testPoll.id, {
        sources: { WEB: true },
        textReply: 'Thanks',
        WEB: {
          answerFeedbackEnabled: true,
          correctAnswerFeedback: 'Updated correct message',
          incorrectAnswerFeedback: 'Updated incorrect message',
          answerFeedbackURL: 'https://new-url.com',
          answerFeedbackURLLabel: 'New label',
          selectedTemplate: 'nextGen'
        }
      });

      const settings = await PollSetting.findOne({ where: { pollId: testPoll.id } });
      expect(settings.WEBCorrectAnswerFeedback).to.equal('Updated correct message');
      expect(settings.WEBIncorrectAnswerFeedback).to.equal('Updated incorrect message');
      expect(settings.WEBAnswerFeedbackURL).to.equal('https://new-url.com');
      expect(settings.WEBAnswerFeedbackURLLabel).to.equal('New label');
    });
  });

  // ──────────────────────────────────────────────────────────────
  // Database Model: PollSetting schema has feedback fields
  // ──────────────────────────────────────────────────────────────
  describe('PollSetting Model - Answer feedback fields', () => {
    it('should have all answer feedback columns defined', () => {
      const attributes = PollSetting.rawAttributes;
      expect(attributes).to.have.property('WEBAnswerFeedbackEnabled');
      expect(attributes).to.have.property('WEBCorrectAnswerFeedback');
      expect(attributes).to.have.property('WEBIncorrectAnswerFeedback');
      expect(attributes).to.have.property('WEBAnswerFeedbackURL');
      expect(attributes).to.have.property('WEBAnswerFeedbackURLLabel');
    });

    it('WEBAnswerFeedbackEnabled should be BOOLEAN type', () => {
      const attr = PollSetting.rawAttributes.WEBAnswerFeedbackEnabled;
      expect(attr.type.constructor.name).to.include('BOOLEAN');
    });

    it('WEBCorrectAnswerFeedback should be STRING type', () => {
      const attr = PollSetting.rawAttributes.WEBCorrectAnswerFeedback;
      expect(attr.type.constructor.name).to.include('STRING');
    });

    it('WEBIncorrectAnswerFeedback should be STRING type', () => {
      const attr = PollSetting.rawAttributes.WEBIncorrectAnswerFeedback;
      expect(attr.type.constructor.name).to.include('STRING');
    });

    it('WEBAnswerFeedbackURL should be STRING type', () => {
      const attr = PollSetting.rawAttributes.WEBAnswerFeedbackURL;
      expect(attr.type.constructor.name).to.include('STRING');
    });

    it('WEBAnswerFeedbackURLLabel should be STRING type', () => {
      const attr = PollSetting.rawAttributes.WEBAnswerFeedbackURLLabel;
      expect(attr.type.constructor.name).to.include('STRING');
    });
  });

  // ──────────────────────────────────────────────────────────────
  // Supported Engagement Types
  // ──────────────────────────────────────────────────────────────
  describe('Supported Engagement Types', () => {
    const engagementTypes = ['poll', 'qa', 'wordCloud'];

    engagementTypes.forEach((type) => {
      it(`should save answer feedback for engagement type: ${type}`, async () => {
        const poll = await Poll.create({
          userId: testUser.id,
          isActive: true,
          type,
          position: 1,
          revision: 1,
          label: `Test ${type} engagement`
        });

        await createLib.pollSettings({
          pollId: poll.id,
          type,
          questionId: testQuestion.id,
          sources: { WEB: true },
          textReply: 'Thanks',
          WEB: {
            answerFeedbackEnabled: true,
            correctAnswerFeedback: `Correct for ${type}`,
            incorrectAnswerFeedback: `Incorrect for ${type}`,
            answerFeedbackURL: 'https://example.com/resource',
            answerFeedbackURLLabel: 'Learn more',
            selectedTemplate: 'nextGen'
          }
        }, testUser.id);

        const settings = await PollSetting.findOne({ where: { pollId: poll.id } });
        expect(settings.WEBAnswerFeedbackEnabled).to.equal(true);
        expect(settings.WEBCorrectAnswerFeedback).to.equal(`Correct for ${type}`);
        expect(settings.WEBIncorrectAnswerFeedback).to.equal(`Incorrect for ${type}`);
        expect(settings.WEBAnswerFeedbackURL).to.equal('https://example.com/resource');
        expect(settings.WEBAnswerFeedbackURLLabel).to.equal('Learn more');
      });
    });
  });
});
