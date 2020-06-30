import connection from '../../modules/DDBConnection';

import BallotError from '../../lib/errors/BallotError';

/**
 * @todo Need to update recordsToAdd and recordsToRemove arrays every time before running the script
 */
const recordsToAdd = [
  {
    userId: 7,
    phoneNumber: 15122707297
  },
  {
    userId: 7,
    phoneNumber: 15122707292
  },
  {
    userId: 8,
    phoneNumber: 15122707297
  },
];

const recordsToRemove = [
  {
    userId: 7,
    phoneNumber: 15122707292
  }
];


export const batchAdd = async () => {
  try {
    const items = [];
    recordsToAdd.map((item) =>
      items.push({
        PutRequest: {
          Item: {
            'userId': +item.userId,
            'phoneNumber': +item.phoneNumber
          }
        }
      })
    );

    await connection.batchWrite({
      RequestItems: {
        'whitelisted-phone-numbers': items
      }
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'ALLOW_PHONE_NUMBERS', statusCode: 500 });
  }
};

export const batchRemove = async () => {
  try {
    const items = [];
    recordsToRemove.map((item) =>
      items.push({
        DeleteRequest: {
          Key: {
            'userId': +item.userId,
            'phoneNumber': +item.phoneNumber
          }
        }
      })
    );

    await connection.batchWrite({
      RequestItems: {
        'whitelisted-phone-numbers': items
      }
    }).promise();
  } catch (e) {
    throw new BallotError({ message: e, id: 'REMOVE_ALLOWED_PHONE_NUMBERS', statusCode: 500 });
  }
};

