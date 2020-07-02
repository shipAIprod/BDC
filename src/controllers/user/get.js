import User from '../../models/user';
const { Op } = require("sequelize");
import Group from '../../models/group';
import UserSettings from '../../models/user_settings';

function usingToken (token, successClb, errClb ) {
  if (!token || typeof successClb !== "function") {
      return typeof errClb === "function" && errClb();
  }

  User.findOne({where: {externalToken: token}}).then(user => {
    if (user) {
      return successClb(user);
    }
    typeof errClb === "function" && errClb();
  }).catch(() => {
    console.log('no user was found with the token', token);
    typeof errClb === "function" && errClb();
  });
}

const byType = async (type) => {
  const users = await User.findAll({
    attributes: ['userId'],
    where: {
      planId: (type === 'enterprise') ? 12 : (type === 'public') ? { [Op.ne]: 12 } : { [Op.ne]: null }
    },
    raw: true
  });
  return users.map((user) => user.userId);
};

const byEmail = async (email) => {
  const user = await User.findOne({
    attributes: ['userId'],
    where: {
      email: {
        [Op.like]: email
      }
    },
    raw: true
  });
  return user.userId;
};

const allUsersByGroup = (name) =>
  User.findAll({
    include: {
      model: Group,
      where: {
        name
      }
    }
  });

const byGroup = (name, excludeAccountNames, transaction = null) =>
  User.findOne({
    include: {
      model: Group,
      where: {
        name
      }
    },
    where: {
      accountName: {
        [Op.notIn]: excludeAccountNames
      }
    }
  }, { transaction });

/**
 * @todo move this to user lib after merging to master
 */
const byUserId = (userId) =>
  User.findOne({
    where: {
      userId
    },
    include: [ UserSettings ]
  });

export default {
  usingToken,
  byType,
  byEmail,
  allUsersByGroup,
  byGroup,
  byUserId
};
