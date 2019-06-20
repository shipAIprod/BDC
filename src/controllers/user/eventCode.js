import sequelize from 'sequelize';
import User from '../../models/user';
import PossibleEventCode from '../../models/possible_event_code';

const getUniqueEventCode = async () =>
  PossibleEventCode.findOne({
    where: {
      code: {
        $notIn: sequelize.literal('(SELECT CAST(eventCode AS UNSIGNED) AS numEventCode FROM auth_user WHERE eventCode IS NOT NULL HAVING numEventCode > 0 ORDER BY numEventCode)')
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
