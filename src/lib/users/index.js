import Group from '../../models/group';
import Plan from '../../models/plan';
import PlanTier from '../../models/plan_tier';
import UserSettings from '../../models/user_settings';
import User from '../../api/users/user.model';
import BallotError from '../../lib/errors/BallotError';
import groupLib from '../groups';

const getOne = async (userId) => {
  try {
    return await User.findOne({
      where: {
        userId
      },
      include: [{
        model: Plan,
        include: [PlanTier]
      }, Group]
    });
  } catch(e) {
    throw new BallotError({ message: e, id: 'USER_GET_ONE', status: 500 });
  }
};

const setUserLogo = async (logo, userId) => {
  try {
    return await User.update({
      logo,
    }, {
      where: {
        userId,
      },
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_SET_LOGO', status: 500 });
  }
};

const findAll = async () => {
  try {
    return await User.findAll();
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_FIND_ALL', status: 500 });
  }
};

const getByCustomerId = async (stripeCustomerId) => {
  try {
    return await User.findOne({
      include: [{
        model: UserSettings,
        where: {
          stripeCustomerId
        }
      }]
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_GET_BY_CUSTOMER_ID', status: 500 });
  }
};

module.exports = {
  getOne,
  setUserLogo,
  findAll,
  getByCustomerId
};
