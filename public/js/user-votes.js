let UserVotes = (() => {

  let registerVote = (data) => {
    if(!userVoteLink || !data) return;
    let authToken = localStorage.getItem('authorization_token');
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
    registerVote
  }
})();



