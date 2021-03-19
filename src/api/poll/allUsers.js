import Poll from '../../models/poll';
import PollQuestion from '../../models/poll_question';
import PollOption from '../../models/poll_option';
import User from '../../models/user';
import Plan from '../../models/plan';
import VotePercentages from './votePercentages';

import * as pollLib from '../../lib/poll';

const getPollList = async (req, res, next) => {
  try {
    if (req.query.minimal) {
      const polls = await pollLib.get.minimalPollList(req.user.id);
      return res.json(polls);
    }

    const plans = await Plan.findAll({});
    const plansMap = plans.reduce((res, plan) => {
      res[plan.id] = plan.name;
      return res;
    }, {});

    const users = await User.findAll({
      order: [
        ['id', 'DESC']
      ],
      include: [
        { model: Poll, include: { model: PollQuestion, include: PollOption } }
      ],
      raw: true
    });


  } catch (err) {
    next(err);
  }

  if (req.query.minimal) {
    return getMinimalPollList(req, res);
  }
  Plan.findAll({}).then(plans => {
    let obj = {};
    plans.forEach((plan) => {
      obj[plan.id] = plan.name;
    });
    console.log('obj', obj);
    User.findAll({
      order: [
        ['id', 'DESC']
      ],
      include: [
        { model: Poll, include: { model: PollQuestion, include: PollOption } }
      ]
    }).then(users => {
      let userCounter = 0;
      users.forEach((user) => {
        let counter = 0;
        if (!user.polls.length) userCounter++;
        // user.planid obj
        user.dataValues.planName = obj[user.planId];
        user.polls.forEach((poll) => {
          let sum = 0;
          poll.id && VotePercentages.getResults(poll.id, (data) => {
            for (const item in data.Item.Overall) {
              if (!data.Item.Overall.hasOwnProperty(item)) continue;
              sum += data.Item.Overall[item];
            }
            poll.dataValues.voteCount = sum;
            counter++;
            if (counter === user.polls.length) {
              userCounter++;
              if (userCounter === users.length) {
                res.send(users);
                return;
              }
            }
          });
        });

        if (userCounter === users.length) {
          res.send(users);
        }
      });
    });
  });
};

export default getPollList;
