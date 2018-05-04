var UiNotification = (function(notify) {

  function notifyUser(message, options) {
    options = options || {};
    var notification = {
      type: 'error',
      theme: 'relax',
      text: message
    };
    if(options.timeout) {
      notification.timeout = 5000;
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