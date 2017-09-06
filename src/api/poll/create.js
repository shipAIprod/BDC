import createPoll from '../../controllers/poll/create';
import insertDataIntoDDB from '../../controllers/poll/DDB/insertPollIntoDDB';
import insertAnalytics from '../../controllers/poll/DDB/insertAnalytics';
import createFBPoll from '../../controllers/facebook/createPoll';
import getPoll from '../../controllers/poll/getPoll';
import update from '../../controllers/poll/update';
import removePollDDB from '../../controllers/poll/DDB/removePoll';
import responseController from '../../controllers/responseLimit';

let checkIfActivePollExist = (req, res, next) => {
  if (!req.body.isActive) {
    next();
    return;
  }
  let userId = req.user.id;
  getPoll.getActive(userId, poll => {
    if (poll) {
      update.updateByKeyValues(poll.id, userId, ['isActive'], [false], () => {
          removePollDDB(poll.id, () => {
            next();
          }, () => {
            return res.status(400).json({ error: 'data was not removed from DDB'});
          });
        }, (error) => {
          return res.status(400).json({ error});
        });
    } else {
      next();
    }
  });
};

let createPollInMedias = (req, res, next) => {
  if(!req.body.sources || !Object.keys(req.body.sources).length) {
    return res.status(400).json({ error: 'Missing parameter: you should choose at least one source'});
  }
  if(req.body.sources.FB && req.body.FB.type === 'hashtag') {
    createFBPoll(req.user.id, req.body, err => {
      if(err) {
        return res.status(400);
      }
      next();
    });
    return;
  }
  if (req.body.sources.TW) {
    return;
    // create twitter post here
  }

  next();
};

let insertIntoRDS = (req, res, next) => {
  createPoll.insertPoll(req.user.id, req.body, pollId => {
    req.body.pollId = pollId;
    createPoll.insertPollSettings(req.body, () => {
      createPoll.insertPollQuestion(req.body, questionId => {
        req.body.questionId = questionId;
        let option;
        let counter = req.body.options.length;
        for (let i = 0; i < req.body.options.length; i++) {
          option = req.body.options[i];
          (option => {
            createPoll.insertPollOption(req.body, option, optionId => {
              option.id = optionId;
              option.questionId = questionId;
              counter--;
              if (counter === 0) {
                next();
              }
            })
          })(option);
        }
      });
    });
  });
};

let insertIntoDDB = (req, res) => {
  getPoll.getPollById(req.body.pollId, req.user.id, poll => {
    insertAnalytics(poll, (err) => {
      if(err) {
        return res.status(400);
      } else if(!req.body.isActive) {
        return res.send({pollId: req.body.pollId});
      }

      insertDataIntoDDB(poll, req.user, true, (err) => {
        if(err) {
          return res.status(400);
        }
        res.send({pollId: req.body.pollId});
      });
    });
  }, () => {
    // Failed to get poll
    res.send({pollId: null});
  });
};



export default {
  insertIntoDDB,
  createPoll: function() {
  return [responseController.checkResponseLimit(), checkIfActivePollExist, createPollInMedias, insertIntoRDS, insertIntoDDB];
  },
};
