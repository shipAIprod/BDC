$(function() {
  Raven.config('https://5a663cb86a344530a096d9a4754f2a81@sentry.io/241088').install();
});

function getUserByToken (token, callback){
  $.ajax({
    url: basePath + 'api/v1/users/me',
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      if (data && data.email) {
        callback(data);
      }
    }
  });
}

/*
/This will work only when there is only one parameter in the query string
 */
function getQueryParam (param) {
  if (location.search && location.search.indexOf(param !== -1 )) {
    var searchArr = location.search.split(param + '=');
    if (searchArr && searchArr.length && searchArr[1]) {
      return searchArr[1];
    }
  }
};

