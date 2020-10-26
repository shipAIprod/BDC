var SecureRequest = (function ($, TokenM) {

  function ajax(params, cb) {
    var error = null;
    var response = null;

    addAuthParams(params);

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

  function addAuthParams(params) {
    var tokens = TokenM.get();
    if(tokens.link) {
      var connector = '?';
      if(params.url.indexOf('?') !== -1) {
        connector = '&';
      }
      params.url += connector + 'eId=' + tokens.link;
    } else if (tokens.authToken) {
      params.headers = {
        'Authorization': 'apiKey ' + tokens.authToken
      };
    } else if (tokens.session) {
      params.headers = {
        'Authorization': 'Bearer ' + tokens.session
      };
    }
  }

  function get(params, cb) {
    params.type = 'GET';
    ajax(params, cb);
  }

  function put(params, cb) {
    params.type = 'PUT';
    ajax(params, cb);
  }

  function patch(params, cb) {
    params.type = 'PATCH';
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

  function upload(url, data, progressCb, finalCb) {
    var responseObj = null;
    var errorObj = null;
    var params = {
      xhr: xhrRequest,
      url: url,
      data: data,
      processData: false,
      contentType: false,
      type: "POST",
      success: success,
      error: error,
      complete: complete
    };

    addAuthParams(params);

    function success(data) {
      responseObj = data;
      if(responseObj && responseObj.error) {
        errorObj = data.error;
      }
    }

    function xhrRequest() {
      var xhr = new window.XMLHttpRequest();

      xhr.upload.addEventListener("progress", function(evt) {
        if (evt.lengthComputable) {
          var percentComplete = evt.loaded / evt.total;
          percentComplete = parseInt(percentComplete * 100);
          progressCb(percentComplete);
        }
      }, false);

      return xhr;
    }

    function error(err) {
      errorObj = err;
    }

    function complete() {
      finalCb(errorObj, responseObj);
    }

    $.ajax(params);
  }

  return {
    get: get,
    put: put,
    patch: patch,
    post: post,
    delete: remove,
    upload: upload
  };
})(jQuery, TokenManager);