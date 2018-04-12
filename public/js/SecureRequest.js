var SecureRequest = (function ($, TokenM) {
  var tokens = TokenM.get();

  function ajax(params, cb) {
    var error = null;
    var response = null;

    if(tokens.link) {
      var connector = '?';
      if(params.url.indexOf('?') !== -1) {
        connector = '&';
      }
      params.url += connector + 'eId=' + tokens.link;
    } else if (tokens.session) {
      params.headers = {
        'Authorization': 'Bearer ' + tokens.session
      };
    }

    $.ajax(params)
    .done(function(data) {
      response = data;
    })
    .fail(function(err) {
      error = err;
    })
    .complete(function () {
      cb(error, response);
    });
  }

  function get(params, cb) {
    params.type = 'GET';
    ajax(params, cb);
  }

  function put(params, cb) {
    params.type = 'PUT';
    ajax(params, cb);
  }

  function post(params, cb) {
    params.type = 'POST';
    ajax(params, cb);
  }

  function remove(params, cb) {
    params.type = 'DELETE';
    ajax(params, cb);
  }

  return {
    get: get,
    put: put,
    post: post,
    delete: remove,
  };
})(jQuery, TokenManager);