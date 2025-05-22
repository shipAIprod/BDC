const whitelistLib = require('../lib/whitelist');
const voterLib = require('../lib/voter');
const response = require('../lib/response');
const pollLib = require('../lib/poll');
const pollGroupLib = require('../lib/pollGroup');

module.exports.handler = async (event, res) => {
  try {
    const {
      requestContext: {
        authorizer: {
          principalId: voterId
        }
      },
      pathParameters: {
        pollId
      }
    } = event;

    console.log(`Received event: [${JSON.stringify(event)}]`);

    const [poll, user] = await Promise.all([
      +pollId ? pollLib.getById(+pollId) : pollGroupLib.getPollGroupById(pollId),
      voterLib.getVoterById(voterId),
    ]);

    console.log(`Received poll: [${JSON.stringify(poll)}]`);

    const whitelist = poll && poll.whitelistId 
      ? await whitelistLib.getById(poll.whitelistId)
      : null;

    console.log(`Received whitelist: [${JSON.stringify(whitelist)}]`);

    const participants = whitelist ? JSON.parse(whitelist.participants) : [];

    console.log(`Participants: [${JSON.stringify(participants)}]`);
    
    const voteAllowed = whitelist && user
      ? !!participants.find((p) => p.email.toLowerCase() === user.email.toLowerCase())
      : true;
    
    return res.json(response.success({ voteAllowed }));
  } catch (err) {
    console.error('Failed to get whitelist by pollId', err);

    return res.json(response.failure(err));
  }
};