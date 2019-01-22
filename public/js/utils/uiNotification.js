var UiNotification = (function(notify) {

  function notifyUser(message, options) {
    options = options || {};
    var notification = {
      type: 'error',
      theme: 'relax',
      text: message
    };
    if(options.timeout) {
      if(typeof options.timeout === 'boolean') {
        notification.timeout = 5000;
      } else if(options.timeout === 'short') {
        notification.timeout = 2500;
      } else if(options.timeout === 'long') {
        notification.timeout = 7500;
      }

    }
    if(options.type) {
      notification.type = options.type;
    }
    new notify(notification).show();
  }

  return {
    new: notifyUser
  };
})(Noty);