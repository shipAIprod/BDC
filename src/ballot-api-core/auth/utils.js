const policyContext = (data) => {
  const context = {};
  Object.keys(data).forEach((k) => {
    if (k !== 'id' && ['boolean', 'number', 'string'].indexOf(typeof data[k]) !== -1) {
      context[k] = data[k];
    }
  });
  return context;
};

const buildIAMPolicy = (userId, effect, resource, context) => ({
  principalId: userId,
  policyDocument: {
    Version: '2012-10-17',
    Statement: [
      {
        Action: 'execute-api:Invoke',
        Effect: effect,
        Resource: resource
      }
    ]
  },
  context
});

module.exports = {
  policyContext,
  buildIAMPolicy
};

