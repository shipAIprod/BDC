$("#submit").on('click', function(ev) {
  ev.preventDefault();
  const email = $("#email").val();
  const token = localStorage.getItem('token');
  if (!token || !email) {
    console.log("yeah, no info for you");
    window.location.href = basePath;
    return;
  }
  getCallerByToken(token, email);
});

const getCallerByToken = function(token, email){
  $.ajax({
    url: basePath + 'api/v1/users/me',
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(caller) {
      console.log("you are", caller);
      if (caller && caller.groups && checkIsAdmin(caller)) {
        getUserByEmail(token, email);
      } else {
        window.location.href = basePath;
      }
    },
    error: function (err) {
      console.log(err);
    }
  });
};

const checkIsAdmin = function (caller) {
  let isAdmin = false;
  for (let i = 0; i < caller.groups.length; ++i) {
    if (['admin'].indexOf(caller.groups[i].name.toLowerCase().trim()) !== -1) {
      isAdmin = true;
      break;
    }
  }
  return isAdmin;
};

const getUserByEmail = function(token, email) {
  $.ajax({
    url: basePath + 'admin/user/' + email,
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      console.log(data);
      fillUserData(data.user);
    },
    error: function (err) {
      $('#user-info').hide();
      alert("User not found");
    }
  });
};

const fillUserData = function (userData) {
  $('#current-email span').text(userData.email);
  $('#current-name span').text(userData.accountName);
  $('#current-phone-number span').text(userData.phoneNumber);
  $('#current-plan span').text(userData.plan.id + ", $" + userData.plan.price + ", " + userData.plan.name);
  $('#current-logo span').text(userData.logo);
  $('#user-info').show();
}
