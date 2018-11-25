const token = localStorage.getItem('token');
var userInfo;
var userId;

$(".find-user .submit").on('click', function(ev) {
  ev.preventDefault();
  tokenCheck();
  UiNotification.new("Waiting for Data...", {
    type: "warning",
    timeout: true
  });
  const email = $(".find-user .email").val().trim().toLowerCase();
  if (!email) {
    UiNotification.new("Please enter an email to search", {
      type: "error",
      timeout: true
    });
    return;
  }
  getUserByEmail(email);
});

$(".update").on('click', function(ev) {
  ev.preventDefault();
  tokenCheck();
  UiNotification.new("Updating user data", {
    type: "warning",
    timeout: true
  });
  var collectedNewData = collectNewData();
  var email = getLatestEmail();
  if (collectedNewData.newEmail && !isEmailValid(collectedNewData.newEmail)) {
    UiNotification.new("Email address is not valid", {
      type: "error",
      timeout: true
    });
    return;
  }
  if (collectedNewData.newNumber && !isPhoneValid(collectedNewData.newNumber)) {
    UiNotification.new("Phone number is not valid", {
      type: "error",
      timeout: true
    });
    return;
  }
  collectedNewData = $.param(collectedNewData, true);
  updateUserData(collectedNewData, email);
});

$(".delete-user").on('click', function(ev) {
  ev.preventDefault();
  tokenCheck();
  const result = confirm("Pressing 'OK' will delete the selected user. Click 'Cancel' to close the dialog without deleting.");
  if (result) {
    UiNotification.new("Deleting user account...", {
      type: "warning",
      timeout: true
    });
    deleteUser(userId);
  }
});

$('.gamification-csv').on('click', function(e) {
  e.preventDefault();
  getVotersData();
});

var tokenCheck = function() {
  if (!token) {
    window.location.href = redirectPath;
    return;
  }
};

var collectNewData = function() {
  var newTemplates = $('.checkbox input:checked').map(function() {
    return this.value;
  }).get();
  var newActivateDate = false;
  var newExpiryDate = $('#change-date').val() || false;
  if (newExpiryDate) {
    newActivateDate = new Date(new Date(newExpiryDate).getTime() - 30 * 24 * 60 * 60 * 1000).toUTCString();
  }
  var newPlan = $('#change-plan option:selected').val();
  if (Number(newPlan) === Number(planId)) {
    newPlan = null;
  }
  return {
    userId: userId,
    newEmail: $('#change-email').val().trim().toLowerCase(),
    newName: $('#acc-name').val().trim(),
    newLogo: $('#new-logo').val().trim(),
    newResponses: $('#responses').val().trim(),
    newCountryCode: $('#new-countryCode').val().trim(),
    newTimeZone: $('#new-timeZone').val().trim(),
    newNumber: $('#new-number').val().trim(),
    phoneSID: $('#phonesid').val().trim(),
    newActivateDate: newActivateDate,
    resetPaymentData: $('#payment-reset option:selected').val(),
    newPlan: newPlan,
    newTemplates: newTemplates,
    gamification: $('#gamification').val(),
  };
};

const getLatestEmail = function() {
  var email = userInfo.user.email.toLowerCase();
  var newEmail = $('#change-email').val().trim().toLowerCase();
  if (newEmail && email !== newEmail) {
    email = newEmail;
  }
  return email;
};

const updateUserData = function(newData, email) {
  $.ajax({
    url: basePath + 'admin/controls',
    type: 'POST',
    data: newData,
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new("Successfully updated user data", {
        type: "success",
        timeout: true
      });
      $('.user-info').hide();
      $('.update-user').hide();
      getUserByEmail(email);
    },
    error: function(err) {
      if (err.status === 401) {
        window.location.href = redirectPath;
      }
      var message = "";
      if (err.status === 409) {
        message = "Account name or email already taken";
      } else {
        message = "Something went wrong when updating user information. Please check your input fields and try again";
      }
      console.log("Could not update user data", err);
      showErrorMessage(message);
    }
  });
};

const deleteUser = function(userId) {
  console.log(userId)
  $.ajax({
    url: basePath + 'admin/user',
    type: 'POST',
    data: {userId: userId},
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      UiNotification.new("Successfully deleted user.", {
        type: "success",
        timeout: true
      });
      $('.user-info').hide();
      $('.update-user').hide();
    },
    error: function(err) {
      if (err.status === 401) {
        window.location.href = redirectPath;
      } else {
        UiNotification.new("Unable to delete user, contact eng", {
          type: "error",
          timeout: true
        });
        console.log("Error: ", err);
      }
    }
  });
};

const showErrorMessage = function(message) {
  UiNotification.new(message, {
    type: "error",
    timeout: true
  });
};

const isPhoneValid = function(number) {
  const pattern = /^\d+$/;
  return pattern.test(number);
};

const isEmailValid = function(email) {
  const pattern = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/;
  return pattern.test(email);
};

const createTemplates = function(userData) {
  $(".change-templates div").remove();
  var $checkbox;
  for (var i = 0; i < userData.templates.length; i++) {
    $checkbox = $('.template .checkbox').clone();
    $checkbox.find('input').prop('value', userData.templates[i].templateId);
    $checkbox.find('strong').text(userData.templates[i].name);
    $checkbox.find('em').text(userData.templates[i].type);
    $('.change-templates').append($checkbox);
  }
};

const showUserTemplates = function(userData) {
  for (var i = 0; i < userData.userTemplates.length; i++) {
    $('.change-templates input[value=' + userData.userTemplates[i].templateId + ']').prop('checked', true);
  }
};

const getUserByEmail = function(email) {
  $.ajax({
    url: basePath + 'admin/user?email=' + email,
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      console.log(data);
      UiNotification.new("Loading user data...", {
        type: "success",
        timeout: true
      });
      fillUserData(data.userData);
    },
    error: function(err) {
      if (err.status === 401) {
        window.location.href = redirectPath;
      } else {
        $('.user-info').hide();
        UiNotification.new("User not found", {
          type: "error",
          timeout: true
        });
      }
    }
  });
};

const fillUserData = function(userData) {
  $(".update-user input").val('');
  $('#payment-reset').val(0);
  userId = userData.user.id;
  planId = userData.user.plan.id;
  userInfo = userData;
  var createdDate = new Date(userData.user.date_created).toUTCString();
  var expireDate = new Date(new Date(userData.userSettings.activatingDate).getTime() + 30 * 24 * 60 * 60 * 1000).toUTCString();
  $('.current-email').text(userData.user.email);
  $('.current-name').text(userData.user.accountName);
  $('.current-country-code').text(userData.user.countryCode);
  $('.current-phone-number').text(userData.user.phoneNumber);
  $('.current-plan').text("ID: " + userData.user.plan.id + ", Price: $" + userData.user.plan.price + ", Name: " + userData.user.plan.name);
  $('.current-responses').text("Plan Limit: " + userData.responses.userResponses.planLimit + ", Available: " + (Number(userData.responses.userResponses.planLimit) - Number(userData.responses.userResponses.responseCount)) + ", Spent: " + userData.responses.userResponses.responseCount);
  $('.current-logo').text(userData.user.logo);
  $('.creation-date').text(createdDate);
  $('.expiry-date').text(expireDate);
  $('.user-info').show();
  createTemplates(userData);
  showUserTemplates(userData);
  $('#change-plan').val(userData.user.plan.id);
  $('#gamification').val(+(userData.user.endpoint_settings && userData.user.endpoint_settings[0].canGamify));
  $('.update-user').show();
};

const getVotersData = function() {
  $.ajax({
    url: basePath + 'admin/user/endpoint/voters',
    type: 'GET',
    data: {
      userId: userId
    },
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      UiNotification.new("Voters data will be emailed to support[at]excitem[dot]tv", {
        type: "success",
        timeout: true
      });
    },
    error: function(err) {
      if (err.status === 401) {
        window.location.href = redirectPath;
      }
    }
  });
};

