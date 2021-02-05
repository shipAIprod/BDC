import BallotError from '../../../errors/BallotError';
import { IVS } from 'aws-sdk';

const ivs = new IVS({
  apiVersion: '2020-07-14'
});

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