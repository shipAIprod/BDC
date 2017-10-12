var UserVote = (function() {

  var submit = function(data) {
    var authToken = localStorage.getItem('authorization_token');
    if(!userVoteLink || !data || !authToken) return;
    $.ajax({
      url: userVoteLink,
      type: 'POST',
      data: JSON.stringify(data),
      headers: {
        'Authorization': authToken
      },
      success: (data) => {
        console.log('successfuly registered', data);
      },
      error: (error) => {
        console.log('error', error);
      }
    });
  };

  return {
    submit: submit
  };
})();



