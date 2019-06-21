import sequelize from 'sequelize';
import User from '../../models/user';
import PossibleEventCode from '../../models/possible_event_code';

const getUniqueEventCode = async () =>
  PossibleEventCode.findOne({
    where: {
      code: {
        $notIn: sequelize.literal("(SELECT eventCode FROM auth_user WHERE eventCode REGEXP '^[0-9]+$' ORDER BY eventCode)")
      }
    },
    order: [['code', 'ASC']],
    raw: true
  });

export const assignEventCode = async ({ userId }) => {
  let eventCode = (await getUniqueEventCode()).code || null;
  if(!eventCode) {
    // TODO: Send an email here to eng@excitem.tv
    console.log('We have run out of event codes or DB cxn down');
    return;
  }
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
