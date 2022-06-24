const { validationResult } = require('express-validator');
const BallotError = require('./errors/BallotError');

module.exports = (req, res, next) => {
  try {
    const {
      errors
    } = validationResult(req);
    if (errors && errors[0]) {
      throw new BallotError({
        message: `Invalid value '${errors[0].value}' supplied in ${errors[0].location} for '${errors[0].param}'`,
        id: 'API_VALIDATION_FAILED',
        statusCode: 400
      });
    }
    next();
  } catch (e) {
    next(e);
  }
};
