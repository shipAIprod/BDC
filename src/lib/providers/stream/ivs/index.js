import BallotError from '../../../errors/BallotError';
import { IVS } from 'aws-sdk';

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
    const regex = new RegExp(`arn:aws:ivs:(.+):${process.env.AWS_ACCOUNT_ID}`);
    const regionMatch = channelArn.match(regex);
    if (!(regionMatch || []).length || !regionMatch.length > 1) {
      throw new Error('Channel Arn malformed');
    }
    const ivs = new IVS({
      apiVersion: '2020-07-14',
      region: regionMatch[1]
    });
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
