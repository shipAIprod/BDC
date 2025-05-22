
const getResponse = (statusCode, body = {}) =>
(body);

const success = (body = {}) => getResponse(200, body);
const failure = (body = {}) => getResponse(body.status || 500, body);

module.exports = {
  success,
  failure
};
