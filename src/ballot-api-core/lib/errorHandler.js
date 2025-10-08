import * as Sentry from '@sentry/node';
import BallotError from './BallotError';

Sentry.init({
  dsn: process.env.SENTRY_URL,
  environment: process.env.AWS_SERVERLESS_STAGE,
});

export const errorHandler = async (error) => {
  console.error('errorHandler', error);
  if (process.env.AWS_SERVERLESS_STAGE !== 'local' && (error || {}).statusCode !== 400) {
    Sentry.captureException(error);
    await Sentry.flush(2000);
  }
  // Filter out trace, etc
  return new BallotError({
    id: 'ERROR',
    message: error.message || '',
    statusCode: error.statusCode || 500,
  });
};

export default errorHandler;
