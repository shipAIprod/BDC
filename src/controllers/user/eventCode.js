import sequelize from 'sequelize';
import User from '../../models/user';
import PossibleEventCode from '../../models/possible_event_code';

const getUniqueEventCode = () =>
  PossibleEventCode.findOne({
    where: {
      used: {
        [sequelize.Op.eq]: null
      }
    },
    order: [['code', 'ASC']],
    raw: true
  });

const markCodeUsed = (code) =>
  PossibleEventCode.update({ used: true }, { where: { code } });

export const assignEventCode = async ({ userId, eventCode = null }) => {
  eventCode = eventCode || ((await getUniqueEventCode()).code || null);
  if (!eventCode) {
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
  await markCodeUsed(eventCode);
};

export default {
  assignNew: assignEventCode
};
