var token = localStorage.getItem('token');

var QRCode = (function($, UserStore) {
  function insertQROnPage(qrCode) {
    $('#qr').attr('src', qrCode);
  }

  function receiveQRCode(cb) {
    $.ajax({
      url: apiPath + 'api/v1/poll/qr-code/' + UserStore.eventCode(),
      type: 'GET',
      contentType: 'application/json',
      headers: {
        Authorization: 'Bearer ' + token,
      },
      success: function(data) {
        cb(null, data);
      },
      error: function(err) {
        cb(err, null);
      },
    });
  }

  function initialize(mode) {
    if (mode === 'web') {
      receiveQRCode(function (err, res) {
        if (!err && res && res.data) {
          insertQROnPage(res.data);
        }
      });
    }
  }

  return {
    init: initialize,
  };
})(jQuery, UserStore);
