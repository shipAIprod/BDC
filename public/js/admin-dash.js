$(".find-user .submit").on('click', function(ev) {
  ev.preventDefault();
  $('.message').text("Waiting for Data...");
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
  $('.message').show();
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
      $('.message').hide();
    },
    error: function (err) {
      $('.user-info').hide();
      $('.message').text("Something went wrong. Please reload the page and try again.");
      alert("User not found");
    }
  });
};

const fillUserData = function (userData) {
  let createdDate = new Date(userData.user.date_created).toUTCString();
  let expireDate = new Date(new Date (userData.user.date_created).getTime() + 30 * 24 * 60 * 60 * 1000).toUTCString();
  $('.current-email').text(userData.user.email);
  $('.current-name').text(userData.user.accountName);
  $('.current-phone-number').text(userData.user.phoneNumber);
  $('.current-plan').text("ID: " + userData.user.plan.id + ", Price: $" + userData.user.plan.price + ", Name: " + userData.user.plan.name);
  $('.current-responses').text("Plan Limit: " + userData.responses.userResponses.planLimit + ", Spent Responses: " + userData.responses.userResponses.responseCount);
  $('.current-logo').text(userData.user.logo);
  $('.creation-date').text(createdDate);
  $('.expiry-date').text(expireDate);
  $('.user-info').show();
  createTemplates(userData);
  showUserTemplates(userData);
  $('#change-plan').val(userData.user.plan.id);
  $('#new-number').val(userData.user.phoneNumber);
  $('.update-user').show();
}

const createTemplates = function (userData) {
  $(".change-templates div").remove();
  for(let i = 0; i < userData.templates.length; i++) {
    $(".change-templates").append("<div class='checkbox'><label><input type='checkbox' value='" + userData.templates[i].templateId + "'><strong>" + userData.templates[i].name + "</strong> Type: " + userData.templates[i].type + "</label></div>");
  }
}

const showUserTemplates = function (userData) {
  for(let i = 0; i < userData.userTemplates.length; i++) {
    $('.change-templates input[value=' + userData.userTemplates[i].templateId + ']').prop('checked', true);
  }
}
