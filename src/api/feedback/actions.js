import connection from '../../modules/DDBConnection';
import * as updateFeedback from '../../controllers/feedback/update';
import deleteFeedback from '../../controllers/feedback/delete';
import clients from '../event/clients';
import BallotError from '../../lib/errors/BallotError';

function updateUsers({ pollId, accountName, feedbackId, oldState, newState, feedback }) {
  const data = {
    delta: true,
    set: [{
      action: 'move',
      feedbackId,
      oldState,
      newState,
      feedback
    }]
  };
  if (pollId === -1) {
    clients.broadcast('/user', accountName, 'feedback', data);
  } else {
    clients.broadcast('/poll', pollId, 'feedback', data);
  }
}

export const stateChange = async (req, res, next) => {
  try {
    const { id: feedbackId, oldState, newState, pollId } = req.body;
    console.log('req.body', req.body);
    const { accountName } = req.user;
    if (!feedbackId || !oldState || !newState || !pollId ||
      ['archived', 'unread', 'starred', 'profane'].indexOf(oldState) === -1 ||
      ['archived', 'unread', 'starred', 'profane', 'removed'].indexOf(newState) === -1) {
      throw new BallotError({ message: 'Invalid data', id: 'STATE_CHANGE', statusCode: 400 });
    }
    if (pollId === -1 && !accountName) {
      throw new BallotError({ message: 'AccountName is missing', id: 'STATE_CHANGE', statusCode: 400 });
    }
    const feedback = newState === 'removed' ?
      await remove(feedbackId) :
      await updateFeedback.state(req.user.id, feedbackId, newState);
    updateUsers({
      pollId,
      accountName,
      feedbackId,
      oldState,
      newState,
      feedback
    });
    res.json(true);
  } catch (e) {
    next(e);
  }
}

async function remove(feedbackId) {
  try {
    return await connection.delete({
      TableName: 'feedback',
      Key: {
        feedbackId,
      },
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'REMOVE_FEEDBACK', statusCode: 500 });
  }
}

export const deleteForPoll = (req, res) => {
  const { pollId, state } = req.params;
  if(isNaN(+pollId)) {
    return res.status(400).end();
  }
  deleteFeedback.forPoll({
    state,
    pollId: +pollId
  }, (err, info) => err ? res.status(500).end() : res.json(info).end());
};

export const deleteForUser = (req, res) => {
  const {
    user: {
      id: userId
    },
    params: {
      state
    }
  } = req;
  deleteFeedback.forUser({
    state,
    userId
  }, (err, info) => err ? res.status(500).end() : res.json(info).end());
};

export const archiveForUser = async (req, res, next) => {
  try {
    const {
      user: {
        id: userId
      }
    } = req;
    res.json(await updateFeedback.archiveAll({ userId, pollId: -1 }));
  } catch (e) {
    next(e);
  }
};
