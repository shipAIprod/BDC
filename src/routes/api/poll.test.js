/* global describe, it, before, beforeEach */
import { expect, sandbox } from '../../../test/setup';
import sequelize from '../../lib/database';
import { initializeAssociations } from '../../models/associations';
import User from '../../models/user';
import Poll from '../../models/poll';
import WebPoll from '../../models/web_poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';

// Initialize associations for tests
initializeAssociations();

describe('Poll API Endpoints - Database Integration Tests', () => {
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
      questions: JSON.stringify([{
        question: testPollQuestion.question,
        options: testPollOptions.map((opt) => opt.optionText)
      }]),
      votingEnabled: true,
      resultsEnabled: true
    });
  });

  describe('Database Operations - Poll Creation and Retrieval', () => {
    it('should create and retrieve poll from database', async () => {
      // Verify test data was created
      const retrievedPoll = await Poll.findByPk(testPoll.id);

      expect(retrievedPoll).to.exist;
      expect(retrievedPoll.id).to.equal(testPoll.id);
      expect(retrievedPoll.userId).to.equal(testUser.id);
      expect(retrievedPoll.isActive).to.be.true;
      expect(retrievedPoll.type).to.equal('poll');
    });

    it('should retrieve poll question from database', async () => {
      const retrievedQuestion = await PollQuestion.findOne({
        where: { pollId: testPoll.id }
      });

      expect(retrievedQuestion).to.exist;
      expect(retrievedQuestion.question).to.equal('What is your favorite color?');
      expect(retrievedQuestion.pollId).to.equal(testPoll.id);
      expect(retrievedQuestion.isDeleted).to.be.false;
    });

    it('should retrieve poll options from database', async () => {
      const retrievedOptions = await PollOption.findAll({
        where: { questionId: testPollQuestion.id },
        order: [['order', 'ASC']]
      });

      expect(retrievedOptions.length).to.equal(3);
      expect(retrievedOptions[0].optionText).to.equal('Red');
      expect(retrievedOptions[1].optionText).to.equal('Blue');
      expect(retrievedOptions[2].optionText).to.equal('Green');
    });

    it('should retrieve web poll from database', async () => {
      const retrievedWebPoll = await WebPoll.findOne({
        where: { pollId: testPoll.id }
      });

      expect(retrievedWebPoll).to.exist;
      expect(retrievedWebPoll.pollId).to.equal(testPoll.id);
      expect(retrievedWebPoll.userId).to.equal(testUser.id);
      expect(retrievedWebPoll.product).to.equal('poll');
      expect(retrievedWebPoll.votingEnabled).to.be.true;
      expect(retrievedWebPoll.resultsEnabled).to.be.true;
    });

    it('should maintain relationships between poll, question, and options', async () => {
      // Test that we can query related data
      const pollWithQuestion = await Poll.findByPk(testPoll.id);
      const question = await PollQuestion.findOne({
        where: { pollId: pollWithQuestion.id }
      });
      const options = await PollOption.findAll({
        where: { questionId: question.id }
      });

      expect(pollWithQuestion).to.exist;
      expect(question).to.exist;
      expect(question.pollId).to.equal(pollWithQuestion.id);
      expect(options.length).to.equal(3);
    });
  });

  describe('Poll ID Validation with Database', () => {
    it('should validate poll ID exists in database', async () => {
      const isValidPollId = async (pollId) => {
        if (isNaN(Number(pollId))) return false;
        const poll = await Poll.findByPk(Number(pollId));
        return poll !== null;
      };

      expect(await isValidPollId(testPoll.id)).to.be.true;
      expect(await isValidPollId('99999')).to.be.false;
      expect(await isValidPollId('invalid')).to.be.false;
    });

    it('should return poll data for valid poll ID', async () => {
      const poll = await Poll.findByPk(testPoll.id);

      expect(poll).to.exist;
      expect(poll.id).to.equal(testPoll.id);
      expect(poll.userId).to.equal(testUser.id);
      expect(poll.isActive).to.be.true;
    });

    it('should return null for non-existent poll ID', async () => {
      const poll = await Poll.findByPk(99999);
      expect(poll).to.be.null;
    });
  });

  describe('Poll Settings Data Structure', () => {
    it('should have all required data for poll settings endpoint', async () => {
      // This simulates what the getPollSettings endpoint needs
      const poll = await Poll.findByPk(testPoll.id);
      const webPoll = await WebPoll.findOne({ where: { pollId: testPoll.id } });
      const question = await PollQuestion.findOne({ where: { pollId: testPoll.id } });
      const options = await PollOption.findAll({ where: { questionId: question.id } });

      // Verify all data exists
      expect(poll).to.exist;
      expect(webPoll).to.exist;
      expect(question).to.exist;
      expect(options.length).to.be.greaterThan(0);

      // Verify data structure matches what API endpoint would return
      const pollSettingsData = {
        pollId: poll.id,
        question: question.question,
        options: options.map(opt => ({
          id: opt.id,
          text: opt.optionText,
          order: opt.order
        })),
        isActive: poll.isActive,
        votingEnabled: webPoll.votingEnabled,
        resultsEnabled: webPoll.resultsEnabled
      };

      expect(pollSettingsData.pollId).to.equal(testPoll.id);
      expect(pollSettingsData.question).to.equal('What is your favorite color?');
      expect(pollSettingsData.options.length).to.equal(3);
      expect(pollSettingsData.isActive).to.be.true;
    });
  });
});
