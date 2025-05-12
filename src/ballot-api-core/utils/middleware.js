const errorHandler = require('../lib/errorHandler');

exports.chain = (...args) => async (event, context, callback) => {
  try {
    for (const arg of args) {
      const result = await arg(event, context, callback);
      if (result) return result;
    }
  } catch (err) {
    callback(await errorHandler(err));
  }
};