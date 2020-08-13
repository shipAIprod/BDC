import sequelize from 'sequelize';

import User from '../../models/user';
import PossibleEventCode from '../../models/possible_event_code';
import BallotError from '../../lib/errors/BallotError';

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

const markCodeUsed = async (code) => {
  try {
    await PossibleEventCode.update({ used: true }, { where: { code } });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_MARK_CODE_USED', statusCode: 500 });
  }
};

export const assignEventCode = async ({ userId, eventCode = null }) => {
  //TODO: MOVE TO SEPARATE METHOD
  try {
    eventCode = eventCode || ((await getUniqueEventCode()).code || null);
    if (!eventCode) {
      throw new Error('We have run out of event codes or DB cxn down');
    }
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_ASSIGN_EVENT_CODE', statusCode: 500 });
  }

  //TODO: MOVE TO USER LIB
  try {
    await User.update({
      eventCode
    }, {
      where: {
        userId
      }
    });
  } catch (e) {
    throw new BallotError({ message: e, id: 'USER_ASSIGN_EVENT_CODE', statusCode: 500 });
  }

  await markCodeUsed(eventCode);
};

export default {
  assignNew: assignEventCode
};
