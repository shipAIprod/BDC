'use strict';

const AudienceEvents = (function(controller) {
  const socket = new ReconnectingWebSocket('wss://ha1bxt8783.execute-api.us-west-1.amazonaws.com/local/');

  socket.addEventListener('open', function (event) {
    socket.send(JSON.stringify({
      action: 'join',
      groupName: '/user:' + accountName
    }));
  });

  socket.addEventListener('close', function (event) {
    console.log('WSS close', event);
  })

  socket.addEventListener('error', function (event) {
    console.log('WSS error', event);
  });

  socket.addEventListener('message', function (event) {
    const data = JSON.parse(event.data);
    if ((data || {}).action === 'setFeedback') {
      const feedback = ((data || {}).payload || {}).set || [];
      feedback.forEach(function(item) {
        console.log('item',item);
        switch(item.action) {
          case 'featureChange':
            controller.featureChangeEventReceived(item);
            break;
          case 'submit':
            controller.submitEventReceived(item);
            break;
          case 'reply':
            controller.replyEventReceived(item);
            break;
          case 'move':
            controller.moveEventReceived(item);
            break;
          case 'vote':
            controller.voteEventReceived(item);
            break;
        }
      });
    }
  });
})(AudienceController);
