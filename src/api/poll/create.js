import connection from '../../modules/DDBConnection';

import createPoll from '../../controlllers/poll/create';
import insertDataIntoDDB from '../../modules/insertPolIntoDDB';
import getPollById from '../../modules/getPollById';
import createFBPoll from '../../controlllers/facebook/createPoll'

let createPollInMedias = (req, res, next) => {
  if(!req.body.sources || !Object.keys(req.body.sources).length) {
    return res.status(400).json({ error: 'Missing parameter: you should choose at least one source'});
  }
  if(req.body.sources.FB && req.body.FB.type === 'hashtag') {
    createFBPoll(req.user.id, req.body, next);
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
          createPoll.insertPollOption(req.body, option, optionId => {
            option.id = optionId;
            option.questionId = questionId;
            counter--;
            if (counter === 0) {
              next();
            }
          });
        }
      });
    });
  });
};

let insertIntoDDB = (req, res) => {
  getPollById(req.body.pollId, req.user.id, poll => {
    insertDataIntoDDB(poll, req.user, () => {
      res.send({pollId: req.body.pollId});
    });
  }, () => {});
};

export default function() {
  return [createPollInMedias, insertIntoRDS, insertIntoDDB]
};
