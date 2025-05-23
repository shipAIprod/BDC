import * as whitelistLib from '../lib/whitelist.js';
import * as voterLib from '../lib/voter.js';
import * as response from '../lib/response.js';
import * as pollLib from '../lib/poll.js';
import * as pollGroupLib from '../lib/pollGroup.js';

export const handler = async (event, res) => {
  try {
    const {
      requestContext: {
        authorizer: { principalId: voterId },
      },
      pathParameters: { pollId },
    } = event;

    console.log(`Received event: [${JSON.stringify(event)}]`);

    const [poll, user] = await Promise.all([
      +pollId ? pollLib.getById(+pollId) : pollGroupLib.getPollGroupById(pollId),
      voterLib.getVoterById(voterId),
    ]);

    console.log(`Received poll: [${JSON.stringify(poll)}]`);

    const whitelist =
      poll && poll.whitelistId ? await whitelistLib.getById(poll.whitelistId) : null;

    console.log(`Received whitelist: [${JSON.stringify(whitelist)}]`);

    const participants = whitelist ? JSON.parse(whitelist.participants) : [];

    console.log(`Participants: [${JSON.stringify(participants)}]`);

    const voteAllowed =
      whitelist && user
        ? !!participants.find((p) => p.email.toLowerCase() === user.email.toLowerCase())
        : true;

    res.send(response.success({ voteAllowed }));
  } catch (err) {
    console.error('Failed to get whitelist by pollId', err);

    res.send(response.failure(err));
  }
};
