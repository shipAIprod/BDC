$(".find-user .submit").on('click', function(ev) {
  ev.preventDefault();
  const email = $(".find-user .email").val();
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = basePath + 'auth/login';
    return;
  }
  if (!email) {
    alert("Please enter an email to search");
    return;
  }
  getCallerByToken(token, email);
});

const getCallerByToken = function(token, email) {
  $.ajax({
    url: basePath + 'api/v1/users/me',
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(caller) {
      if (caller) {
        getUserByEmail(token, email, caller.id);
      } else {
        window.location.href = basePath;
      }
    },
    error: function (err) {
      console.log(err);
    }
  });
};

const getUserByEmail = function(token, email, callerId) {
  $.ajax({
    url: basePath + 'admin/user?email=' + email + '&callerId=' + callerId,
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      console.log(data);
      fillUserData(data.userData);
      userId = data.userData.user.id;
    },
    error: function (err) {
      $('.user-info').hide();
      alert("User not found");
    }
  });
};

const fillUserData = function (userData) {
  let createdDate = new Date(userData.user.date_created).toUTCString();
  let expireDate = new Date(new Date (userData.user.date_created).getTime() + 30 * 24 * 60 * 60 * 1000).toUTCString();
  let templateIds = [];
  for(let i = 0; i < userData.userTemplates.length; i++) {
    $('#change-templates option[value=' + userData.userTemplates[i].templateId + ']').attr('selected', true);
  }
  $('.current-email + td').text(userData.user.email);
  $('.current-name + td').text(userData.user.accountName);
  $('.current-phone-number + td').text(userData.user.phoneNumber);
  $('.current-plan + td').text("ID: " + userData.user.plan.id + ", Price: $" + userData.user.plan.price + ", Name: " + userData.user.plan.name);
  $('.current-logo + td').text(userData.user.logo);
  $('.creation-date + td').text(createdDate);
  $('.expiry-date + td').text(expireDate);
  $('.user-info').show();
  $('#change-plan').val(userData.user.plan.id);
  $('.update-user').show();
}
