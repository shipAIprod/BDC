import BallotError from '../../../errors/BallotError';
import { IVS } from 'aws-sdk';

const ivs = new IVS({
  apiVersion: '2020-07-14'
});

const get = async (accountName) => {
  // @todo: Future
};

const create = async (accountName) => {
  // @todo: Future
};

const remove = async () => {
  // @todo: Future
};

const insertTimedMetaData = async ({ channelArn, metadata }) => {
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
  insertTimedMetaData
};