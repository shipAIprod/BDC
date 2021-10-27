import AWS from 'aws-sdk';
import BallotError from '../../errors/BallotError';
AWS.config.update({
  accessKeyId: process.env.AWS_API_GW_ACCESS_KEY,
  secretAccessKey: process.env.AWS_API_GW_ACCESS_SECRET,
  region: process.env.SERVERLESS_REGION
});

const cloudfront = new AWS.CloudFront({
  apiVersion: '2020-05-31'
});

const invalidateCache = async (urls) => {
  try {
    return cloudfront.createInvalidation({
      DistributionId: 'ELDRSOV4LQQIA', /* @todo make dynamic */
      InvalidationBatch: {
        CallerReference: `${Date.now()}`,
        Paths: {
          Quantity: urls.length,
          Items: urls
        }
      }
    }).promise();
  } catch (e) {
    throw new BallotError({
      message: e,
      id: 'INVALIDATE_CLOUDFRONT_CACHE',
      statusCode: 500
    });
  }
};

export default {
  invalidateCache
};
