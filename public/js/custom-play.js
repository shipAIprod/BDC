let tokens = localStorage.getItem('playPollHashs');

if (!tokens) {
  tokens = {};
  localStorage.setItem('playPollHashs', JSON.stringify(tokens));
} else {
  tokens = JSON.parse(tokens);
}

if (pollInfo && !tokens[pollInfo.id]) {
  token = localStorage.getItem('token');
  $.ajax({
    url: apiPath + 'api/v1/registration/getPollHash',
    headers: {
      Authorization: 'Bearer ' + token,
    },
    dataType: 'json',
    contentType: 'application/json; charset=utf-8',
    success: function(data) {
      if (data && data.generatedToken) {
        tokens[pollInfo.id] = data.generatedToken;
        localStorage.setItem('playPollHashs', JSON.stringify(tokens));
      }
      // console.log('hash data ', data);
    },
    error: function(error) {
      console.log(error);
    },
    type: 'GET',
  });
}
