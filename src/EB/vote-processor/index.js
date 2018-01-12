const http = require('http');
const clients = require('socket.io-emitter')({
  host: process.env.CACHE_URL || 'localhost',
  port: process.env.CACHE_PORT || 6379
});
const logger = console;
const votes = {};

http.createServer(function(req, res) {
  req.on('data', function(data) {
    var voteInfo = {};
    try {
      voteInfo = JSON.parse(data.toString());
    } catch (e) {
      return returnResponse(res, 400, 'Invalid json: ' + data.toString());
    }

    if (typeof voteInfo.optionId === 'undefined' ||
        typeof voteInfo.pollId === 'undefined' ||
        (voteInfo.count && isNaN(Number(voteInfo.count))) ) {
      return returnResponse(res, 400, 'Missing optionId/pollId or improper count');
    }

    voteInfo.count = +voteInfo.count || 1;

    if(typeof votes[voteInfo.pollId] === 'undefined') {
      votes[voteInfo.pollId] = {};
    }
    if(typeof votes[voteInfo.pollId][voteInfo.optionId] === 'undefined') {
      votes[voteInfo.pollId][voteInfo.optionId] = 0;
    }
    votes[voteInfo.pollId][voteInfo.optionId] += voteInfo.count;
    returnResponse(res, 200, 'Saved vote');
  });
}).listen(process.env.PORT || 3000);

function returnResponse(httpResponse, status, message) {
  if (status === 200) {
    logger.info(message);
  } else {
    logger.error(message);
  }

  httpResponse.writeHead(status);
  httpResponse.write(message);
  httpResponse.end();
}

function notifyClients() {
  for (var pollId in votes) {
    if (!votes.hasOwnProperty(pollId)) continue;
    clients.of('/poll').in(pollId).emit('results', {
      delta: true,
      set: votes[pollId]
    });
    delete votes[pollId];
  }
}

setInterval(notifyClients, 1000);
