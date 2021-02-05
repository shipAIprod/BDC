import BallotError from '../../../errors/BallotError';
import { IVS } from 'aws-sdk';

const ivs = new IVS({
  apiVersion: '2020-07-14'
});

const get = async (accountName) => {
  // @todo
};

const create = async (accountName) => {
  // @todo
};

const remove = async () => {
  // @todo
};


/*
{
  pollId: 123,
  view: 'poll', // the view to show ['poll', 'correctAnswer', 'leaderboard']
  timer: true, // optional: If truthy, show timer
  period: 20, // for timer countdown value, and score calculation
  startTime: 1612541366646 // unix timestamp
}
*/
const insertMetaData = async ({ channelArn, metadata }) => {
  try {
    // @todo: May need to tweak the timing
    await ivs.putMetadata({
      channelArn,
      metadata
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'INSERT_METADATA',
      statusCode: 500
    });
  }
};

export default {
  insertMetaData
};