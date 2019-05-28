import User from '../../models/user';

const getRandomEventCode = (webOnly) => {
  let name = '';
  let numDigits = webOnly ? 5 : 4;
  for(let i = 0; i < numDigits; ++i) {
    name += Math.ceil(Math.random() * 9);
  }
  return name;
};

const getUniqueEventCode = async (webOnly = false) => {
  let eventCode = '';
  let user = {};
  while(user) {
    eventCode = getRandomEventCode(webOnly);
    user = await User.findOne({
      where: {
        eventCode
      }
    });
  }
  return eventCode;
};

export const assignEventCode = async ({ webOnly, userId }) => {
  let eventCode = await getUniqueEventCode(webOnly);
  await User.update({
    eventCode
  }, {
    where: {
      userId
    }
  });
};

export default {
  assignNew: assignEventCode
};
