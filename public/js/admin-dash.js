const token = localStorage.getItem('token');
var userInfo;

$(".find-user .submit").on('click', function(ev) {
  ev.preventDefault();
  $('.find-user .message').removeClass("error").text("Waiting for Data...");
  const email = $(".find-user .email").val().trim().toLowerCase();
  if (!token) {
    window.location.href = redirectPath;
    return;
  }
  if (!email) {
    alert("Please enter an email to search");
    return;
  }
  getUserByEmail(email);
});

$(".update").on('click', function(ev) {
  ev.preventDefault();
  if(!token) {
    window.location.href = redirectPath;
    return;
  }
  $('.find-user .message').hide();
  $('.update-user .message').removeClass("error success").text("Updating user data").show();
  var collectedNewData = collectNewData();
  var email = getLatestEmail();
  if(collectedNewData.newEmail && !isEmailValid(collectedNewData.newEmail)) {
    $('.update-user .message').removeClass("success").addClass("error").text("Email address is not valid").show();
    return;
  }
  if(collectedNewData.newNumber && !isPhoneValid(collectedNewData.newNumber)) {
    $('.update-user .message').removeClass("success").addClass("error").text("Phone number is not valid").show();
    return;
  }
  collectedNewData = $.param(collectedNewData, true );
  updateUserData(collectedNewData, email);
});

var collectNewData = function () {
  var newTemplates = $('.checkbox input:checked').map(function () {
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
    newNumber: $('#new-number').val().trim(),
    phoneSID: $('#phonesid').val().trim(),
    newActivateDate: newActivateDate,
    resetPaymentData: $('#payment-reset option:selected').val(),
    newPlan: newPlan,
    newTemplates: newTemplates
  };
};

const getLatestEmail = function () {
  var email = userInfo.user.email.toLowerCase();
  var newEmail = $('#change-email').val().trim().toLowerCase();
  if (newEmail && email !== newEmail) {
    email = newEmail;
  }
  return email;
};

const updateUserData = function (newData, email) {
  $.ajax({
    url: basePath + 'admin/controls' ,
    type: 'POST',
    data: newData,
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      console.log("Updated user data");
      $('.update-user .message').removeClass("error").addClass("success").text("Successfully updated user data").show();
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
  })
};

const showErrorMessage = function (message) {
  $('.find-user .message').removeClass("success").addClass("error").text(message).show();
  $('html,body').animate({scrollTop:0},0);
  $('.update-user .message').hide();
}

const isPhoneValid = function (number) {
  const pattern = /^\d+$/;
  return pattern.test(number);
};

const isEmailValid = function (email) {
  const pattern = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/;
  return pattern.test(email);
};

const createTemplates = function (userData) {
  $(".change-templates div").remove();
  var $checkbox;
  for(var i = 0; i < userData.templates.length; i++) {
    $checkbox = $('.template .checkbox').clone();
    $checkbox.find('input').prop('value', userData.templates[i].templateId);
    $checkbox.find('strong').text(userData.templates[i].name);
    $checkbox.find('em').text(userData.templates[i].type);
    $('.change-templates').append($checkbox);
  }
};

const showUserTemplates = function (userData) {
  for(var i = 0; i < userData.userTemplates.length; i++) {
    $('.change-templates input[value=' + userData.userTemplates[i].templateId + ']').prop('checked', true);
  }
};

const getUserByEmail = function(email) {
  $('.find-user .message').show();
  $.ajax({
    url: basePath + 'admin/user?email=' + email,
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      $('.find-user .message').hide();
      console.log(data);
      fillUserData(data.userData);
    },
    error: function (err) {
      if (err.status === 401) {
        window.location.href = redirectPath;
      } else {
        $('.user-info').hide();
        $('.find-user .message').addClass("error").text("Something went wrong. Please reload the page and try again.");
        alert("User not found");
      }
    }
  });
};

const fillUserData = function (userData) {
  $(".update-user input").val('');
  $('#payment-reset').val(0);
  userId = userData.user.id;
  planId = userData.user.plan.id;
  userInfo = userData;
  var createdDate = new Date(userData.user.date_created).toUTCString();
  var expireDate = new Date(new Date (userData.userSettings.activatingDate).getTime() + 30 * 24 * 60 * 60 * 1000).toUTCString();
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
  $('.update-user').show();
};
