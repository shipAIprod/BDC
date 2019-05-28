import User from '../../models/user';

const getRandomEventCode = (numDigits = 4) => {
  let name = '';
  for(let i = 0; i < numDigits; ++i) {
    name += Math.ceil(Math.random() * 9);
  }
  return name;
};

const getUniqueEventCode = async () => {
  let eventCode = '';
  let user = {};
  const numUsers = await User.count({
    where: {
      planId: {
        $ne: 8 // Web Only
      }
    }
  });
  let numDigits = 4;
  while(+numUsers >= (8 * Math.pow(10, numDigits - 1))) {
    numDigits++;
  }
  while(user) {
    eventCode = getRandomEventCode(numDigits);
    user = await User.findOne({
      where: {
        eventCode
      }
    });
  }
  return eventCode;
};

export const assignEventCode = async ({ userId }) => {
  let eventCode = await getUniqueEventCode();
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
