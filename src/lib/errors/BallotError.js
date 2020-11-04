class BallotError extends Error {
  constructor({ message, id = 'UNKNOWN', statusCode = '500' }) {
    super(message);
    this.name = 'BallotError';
    this.id = id;
    this.status = statusCode;
    this.reason = typeof message === 'string' ? message : undefined;
    Object.setPrototypeOf(this, BallotError.prototype);
    Error.captureStackTrace(this, BallotError);
  }
}

module.exports = BallotError;
