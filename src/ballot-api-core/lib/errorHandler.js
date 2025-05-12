const Sentry = require('@sentry/node');
const BallotError = require('./BallotError');

Sentry.init({
  dsn: process.env.SENTRY_URL,
  environment: process.env.AWS_STAGE
});

const errorHandler = async (error) => {
  console.error('errorHandler', error);
  if (process.env.AWS_STAGE !== 'local' && (error || {}).statusCode !== 400) {
    Sentry.captureException(error);
    await Sentry.flush(2000);
  }
  // Filter out trace, etc
  return new BallotError({
    id: 'ERROR',
    message: error.message || '',
    statusCode: error.statusCode || 500
  });
};

module.exports = errorHandler;
