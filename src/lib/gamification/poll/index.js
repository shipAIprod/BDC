import ddb from '../../../modules/DDBConnection';
import BallotError from '../../errors/BallotError';

export const getVoterInfo = async (voterId) => {
  try {
    return await ddb.get({
      Key: {
        userId: voterId
      },
      TableName: `serverless-authentication-users-${process.env.SLS_ENV}`
    })
    .promise()
    .then(({ Item }) =>
      Item
    );
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'GET_VOTER_INFO',
      statusCode: 500
    });
  }
};