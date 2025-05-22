
const getResponse = (statusCode, body = {}) =>
({
  statusCode,
  headers: {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Credentials': true
  },
  body: JSON.stringify(body),
  isBase64Encoded: false
});

const success = (body = {}) => getResponse(200, body);
const failure = (body = {}) => getResponse(body.status || 500, body);

module.exports = {
  success,
  failure
};
