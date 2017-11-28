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

