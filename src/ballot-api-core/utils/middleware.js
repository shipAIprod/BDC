import errorHandler from '../lib/errorHandler';

export const chain =
  (...args) =>
  async (event, context, callback) => {
    try {
      for (const arg of args) {
        const result = await arg(event, context, callback);
        if (result) return result;
      }
    } catch (err) {
      callback(await errorHandler(err));
    }
  };
