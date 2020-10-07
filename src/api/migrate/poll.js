import getPoll from '../../controllers/poll/getPoll';
import * as webPollLib from '../../lib/migrate/webPoll';

const addUserId = (req, res, next) => {
  try {
    const userId = req.body.userId || req.params.userId;
    if (!userId) throw new Error();
    req.user = { id: userId };
    next();
  } catch (error) {
    res.status(400).json('User is not defined');
  }
};

const outputSuccess = (req, res) => res.json({ name: req.data.name });

const getPollsByQuestion = async (req, res) => {
  try {
    const { question } = req.query;
    const polls = await getPoll.getPollsByQuestion(question);
    res.json(polls);
  } catch (error) {
    error.status = 400;
    next(error);
  }
};

const setKeywordEnabled = async (req, res, next) => {
  try {
    console.log('hello');
    res.status(200).end();
    await webPollLib.setKeywordEnabled();
  } catch (e) {
    next(e);
  }
}

export default {
  addUserId,
  outputSuccess,
  getPollsByQuestion,
  setKeywordEnabled
}
