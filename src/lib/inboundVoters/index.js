import ClearedPhoneNumber from '../../models/cleared_phone_number';
import BallotError from '../errors/BallotError';
import { Op } from 'sequelize';

const batchWriteLimit = 25;

const batchAdd = async (userId, phoneNumbers) => {
  try {
    if (!phoneNumbers.length) {
      return;
    }
    const phoneNumbersToWrite = phoneNumbers.splice(0, batchWriteLimit);
    const items = phoneNumbersToWrite.map((phoneNumber) => ({
      voterId: `${userId}-${phoneNumber}`,
      userId: +userId,
      phoneNumber: +phoneNumber,
    }));

    await ClearedPhoneNumber.bulkCreate(items);
    setTimeout(async () => await batchAdd(userId, phoneNumbers), 500);
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'ALLOW_PHONE_NUMBERS',
      statusCode: 500,
    });
  }
};

const getClearedPhoneNumbers = async (ExclusiveStartKey) => {
  try {
    const limit = 1000;
    const offset = ExclusiveStartKey ? parseInt(ExclusiveStartKey) : 0;

    const result = await ClearedPhoneNumber.findAndCountAll({
      limit,
      offset,
      order: [['voterId', 'ASC']],
    });

    return {
      Items: result.rows.map((row) => row.get({ plain: true })),
      Count: result.count,
      LastEvaluatedKey:
        offset + limit < result.count ? (offset + limit).toString() : null,
    };
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_CLEARED_PHONE_NUMBERS',
      statusCode: 500,
    });
  }
};

const removeBulk = async (phoneNumbers) => {
  try {
    if (!phoneNumbers.length) {
      return;
    }
    const recordsToRemove = phoneNumbers.splice(0, batchWriteLimit);
    const voterIds = recordsToRemove.map((item) => item.voterId);

    await ClearedPhoneNumber.destroy({
      where: {
        voterId: {
          [Op.in]: voterIds,
        },
      },
    });

    setTimeout(async () => await removeBulk(phoneNumbers), 500);
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_CLEARED_PHONE_NUMBERS',
      statusCode: 500,
    });
  }
};

const removeAll = async (ExclusiveStartKey) => {
  try {
    const clearedPhoneNumbers = await getClearedPhoneNumbers(ExclusiveStartKey);
    if (clearedPhoneNumbers.Items.length) {
      await removeBulk(clearedPhoneNumbers.Items);
    }
    if (clearedPhoneNumbers.LastEvaluatedKey) {
      await removeAll(clearedPhoneNumbers.LastEvaluatedKey);
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_ALL_CLEARED_PHONE_NUMBERS',
      statusCode: 500,
    });
  }
};

const checkOwner = async (userId, voterId) => {
  try {
    const voter = await ClearedPhoneNumber.findOne({
      where: { voterId },
    });

    if (!voter) {
      throw new Error('Requested voterId not found');
    }

    if (voter.userId !== userId) {
      throw new Error('Not allowed to remove the voter');
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'INBOUND_VOTERS_CHECK_OWNER',
      statusCode: 401,
    });
  }
};

const removeVoter = async (voterId) => {
  try {
    await removeBulk([{ voterId }]);
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_VOTER',
      statusCode: 500,
    });
  }
};

const getVoterId = ({ userId, phoneNumber }) => `${userId}-${phoneNumber}`;

export default {
  batchAdd,
  removeBulk,
  removeAll,
  checkOwner,
  removeVoter,
  getVoterId,
};
