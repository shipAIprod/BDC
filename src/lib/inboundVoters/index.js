import connection from '../../modules/DDBConnection';
import BallotError from '../../lib/errors/BallotError';

const batchWriteLimit = 25;

const batchAdd = async (userId, phoneNumbers) => {
  try {
    const items = [];
    if (!phoneNumbers.length) {
      return;
    }
    const phoneNumbersToWrite = phoneNumbers.splice(0, batchWriteLimit);
    phoneNumbersToWrite.map((phoneNumber) =>
      items.push({
        PutRequest: {
          Item: {
            'voterId': `${userId}-${phoneNumber}`,
            'userId': +userId,
            'phoneNumber': +phoneNumber
          }
        }
      })
    );
    await connection.batchWrite({
      RequestItems: {
        'cleared-phone-numbers': items
      }
    }).promise();
    setTimeout(async () => (await batchAdd(userId, phoneNumbers)), 500);
  } catch (e) {
    throw new BallotError({ message: e, id: 'ALLOW_PHONE_NUMBERS', statusCode: 500 });
  }
};

const getClearedPhoneNumbers = async (ExclusiveStartKey) => {
  try {
    let params = {
      TableName: 'cleared-phone-numbers'
    };
    if (ExclusiveStartKey) {
      params.ExclusiveStartKey = ExclusiveStartKey;
    }
    return await connection.scan(params).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'GET_CLEARED_PHONE_NUMBERS', statusCode: 500 });
  }
};

const removeBulk = async (phoneNumbers) => {
  try {
    const items = [];
    if (!phoneNumbers.length) {
      return;
    }
    const recordsToRemove = phoneNumbers.splice(0, batchWriteLimit);
    recordsToRemove.map((item) =>
      items.push({
        DeleteRequest: {
          Key: {
            voterId: item.voterId
          }
        }
      })
    );
    await connection.batchWrite({
      RequestItems: {
        'cleared-phone-numbers': items
      }
    }).promise();
    setTimeout(async () => (await removeBulk(phoneNumbers)), 500);
  } catch (e) {
    throw new BallotError({ message: e, id: 'REMOVE_CLEARED_PHONE_NUMBERS', statusCode: 500 });
  }
};

const removeAll = async (ExclusiveStartKey) => {
  try {
    const clearedPhoneNumbers = await getClearedPhoneNumbers(ExclusiveStartKey);
    clearedPhoneNumbers.Items.length && await removeBulk(clearedPhoneNumbers.Items);
    clearedPhoneNumbers.LastEvaluatedKey && (await removeAll(clearedPhoneNumbers.LastEvaluatedKey));
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'REMOVE_ALL_CLEARED_PHONE_NUMBERS',
      statusCode: 500
    });
  }
};

const checkOwner = async (userId, voterId) => {
  try {
    const voter = await connection.get({
      TableName: 'cleared-phone-numbers',
      Key: {
        voterId
      }
    }).promise();
    if (!voter || !voter.Item) {
      throw new Error('Requested voterId not found');
    }
    if (voter.Item.userId !== userId) {
      throw new Error('Not allowed to remove the voter');
    }
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'INBOUND_VOTERS_CHECK_OWNER',
      statusCode: 401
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
      statusCode: 500
    });
  }
};

const getVoterId = ({ userId, phoneNumber }) =>  `${userId}-${phoneNumber}`;

export default {
  batchAdd,
  removeBulk,
  removeAll,
  checkOwner,
  removeVoter,
  getVoterId
};
