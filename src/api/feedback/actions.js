import connection from '../../modules/DDBConnection';
import * as updateFeedback from '../../controllers/feedback/update';
import deleteFeedback from '../../controllers/feedback/delete';
import clients from '../event/clients';

function updateUsers({pollId, feedbackId, oldState, newState}) {
  clients.broadcast('/poll', pollId, 'feedback', {
    delta: true,
    set: [
      {
        action: 'move',
        feedbackId,
        oldState,
        newState,
      },
    ],
  });
}

export const stateChange = async (req, res) => {
  const { id: feedbackId, oldState, newState, pollId } = req.body;
  if (!feedbackId || !oldState || !newState || !pollId ||
    ['archived', 'unread', 'starred', 'profane'].indexOf(oldState) === -1 ||
    ['archived', 'unread', 'starred', 'profane', 'removed'].indexOf(newState) === -1) {
    return res.status(400).json('Invalid data');
  }
  const onFeedbackUpdated = (err) => {
    if (err) {
      console.log('Feedback stateChange failed:', err);
      return res.status(400).json('Failed to update feedback');
    }
    updateUsers({
      pollId,
      feedbackId,
      oldState,
      newState,
    });
    res.json(true);
  };

  if (newState === 'removed') {
    remove(feedbackId, onFeedbackUpdated);
  } else {
    try {
      await updateFeedback.state(req.user.id, feedbackId, newState);
      onFeedbackUpdated(null, true);
    } catch (err) {
      onFeedbackUpdated(err);
    }
  }
}

function remove(feedbackId, cb) {
  const params = {
    TableName: 'feedback',
    Key: {
      feedbackId,
    },
  };

  connection.delete(params, cb);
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

export const archiveForUser = (req, res) => {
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
