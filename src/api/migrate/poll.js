import * as webPollLib from '../../lib/migrate/webPoll';
import * as pollLib from '../../lib/poll';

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

const getPollsByQuestion = async (req, res, next) => {
  try {
    const { question } = req.query;
    const polls = await pollLib.get.getPollsByQuestion(question);
    res.json(polls);
  } catch (err) {
    next(err);
  }
};

const setKeywordEnabled = async (req, res, next) => {
  try {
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
