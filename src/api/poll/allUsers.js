import * as pollLib from '../../lib/poll';
import * as userLib from '../../lib/users';
import * as analyticsLib from '../../lib/analytics';
import * as planLib from '../../lib/plans';

const getPollList = async (req, res, next) => {
  try {
    if (req.query.minimal) {
      const polls = await pollLib.get.minimalPollList(req.user.id);
      return res.send(polls);
    }

    const plans = await planLib.getAllPlans();
    const plansMap = plans.reduce((res, plan) => {
      res[plan.id] = plan.name;
      return res;
    }, {});

    const users = await userLib.findAll();

    for (const user of users) {
      user.planName = plansMap[user.planId];
      for (const poll of user.polls) {
        let sum = 0;

        if (poll.id) {
          const data = await analyticsLib.getResults(poll.id);
          for (const item of data.Item.Overall) {
            sum += item;
          }

          poll.voteCount = sum;
        }
      }
    }

    res.send(users);
  } catch (err) {
    next(err);
  }
};

export default getPollList;
