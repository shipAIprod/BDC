'use strict';

const AudienceEvents = (function(controller, url) {
  const init = function() {
    const socket = new ReconnectingWebSocket(url, null, { maxReconnectInterval: 5000 });

    socket.addEventListener('open', function (event) {
      socket.send(JSON.stringify({
        action: 'join',
        groupName: '/user:' + accountName
      }));
    });

    socket.addEventListener('close', function (event) {
      console.log('WSS close', event);
    });

    socket.addEventListener('error', function (event) {
      console.log('WSS error', event);
    });

    socket.addEventListener('message', function (event) {
      const data = JSON.parse(event.data);
      if ((data || {}).action === 'setFeedback') {
        const feedback = ((data || {}).payload || {}).set || [];
        feedback.forEach(function(item) {
          switch(item.action) {
            case 'featureChange':
              controller.onFeedbackFeatureChange(item);
              break;
            case 'submit':
              controller.onFeedbackSubmit(item);
              break;
            case 'reply':
              controller.onFeedbackReply(item);
              break;
            case 'move':
              controller.onFeedbackMove(item);
              break;
            case 'vote':
              controller.onFeedbackVote(item);
              break;
            case 'reset':
              controller.onFeedbackReset(item);
              break;
          }
        });
      }
    });
  };
  return {
    init: init
  };
})(AudienceController, webSocketURL);
