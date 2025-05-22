const Sentry = require("@sentry/node");
const snsLib = require("../lib/sns");
const BallotError = require("../../lib/errors/BallotError");

const actions = {
  newActive: "setNewActivePoll",
  change: "updatePollSettings",
  results: "setResults",
  feedback: "setFeedback",
};

const broadcast = async ({ resource, instance, event, data }) => {
  try {
    await snsLib.publish({
      message: {
        groupName: `/${resource}:${instance}`,
        data: {
          action: actions[event] || event,
          payload: data,
        },
      },
      topic: "ballotWebsocketEvent",
    });
  } catch (e) {
    if (process.env.AWS_STAGE !== "local") {
      Sentry.configureScope((scope) => {
        scope.setTag("resourceType", resource);
        scope.setTag("resourceId", instance);
        scope.setTag("event", event);
        scope.setTag("message", data);
      });
      Sentry.captureException(e);
    } else {
      console.log("broadcast error", e);
    }
    throw new BallotError({
      message: e,
      id: "WEBSOCKET_BROADCAST",
      statusCode: 500,
    });
  }
};

module.exports = {
  broadcast,
};
