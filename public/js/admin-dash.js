$(".find-user .submit").on('click', function(ev) {
  ev.preventDefault();
  $('.find-user .message').removeClass("error").text("Waiting for Data...");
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
  getUserByEmail(token, email);
});

$(".update").on('click', function(ev) {
  ev.preventDefault();
  const token = localStorage.getItem('token');
  if(!token) {
    return console.log("no token");
  }
  let collectedNewData = collectNewData();
  let email = collectedNewData.email;
  let newEmail = collectedNewData.newEmail;
  let newNumber = collectedNewData.newNumber;
  if(newEmail && !isEmailValid(newEmail)) {
    $('.update-user .message').removeClass("success").addClass("error").text("Email address is not valid").show();
    return;
  }
  if(newNumber && !isPhoneValid(newNumber)) {
    $('.update-user .message').removeClass("success").addClass("error").text("Phone number is not valid").show();
    return;
  }
  collectedNewData = $.param(collectNewData(), true );
  $('.find-user .message').removeClass("error").text("Updating user data");
  updateUserData(token, collectedNewData, email);
});

var collectNewData = function () {
  let newTemplates = $('.checkbox input:checked').map(function () {
    return this.value;
  }).get();
  let newExpiryDate = $('#change-date').val();
  let newPlan = $('#change-plan option:selected').val();
  let email = user.user.email;
  console.log(email, "inside the collectNewData");
  let newEmail = $('#change-email').val();
  if (newEmail && email !== newEmail) {
    email = newEmail
  }
  if (newExpiryDate) {
    newExpiryDate = new Date(newExpiryDate);
  }
  if (newPlan == planId) {
    newPlan = null;
  }
  return {
    email: email,
    userId: userId,
    newEmail: newEmail,
    newName: $('#acc-name').val(),
    newLogo: $('#new-logo').val(),
    newResponses: $('#responses').val(),
    newNumber: $('#new-number').val(),
    phoneSID: $('#phonesid').val(),
    newExpiryDate: newExpiryDate,
    resetPaymentData: $('#payment-reset option:selected').val(),
    newPlan: newPlan,
    newTemplates: newTemplates
  };
};

const updateUserData = function (token, newData, email) {
  let test = newData;
  $.ajax({
    url: basePath + 'admin/controls' ,
    type: 'POST',
    data: test,
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function() {
      console.log("Updated user data");
      $('.update-user .message').removeClass("error").addClass("success").text("Successfully updated user data").show();
      $('.user-info').hide();
      $('.update-user').hide();
      getUserByEmail(token, email);
    },
    error: function(err) {
      console.log("Could not update user data", err);
      if (err.status === 409) {
        $('.find-user .message').removeClass("success").addClass("error").text("Account name already taken").show();
        $('html, body').animate({scrollTop:0},0);
      }
      if (err.status === 400) {
        $('.find-user .message').removeClass("success").addClass("error").text("Something went wrong when updating user information. Please check your input fields and try again").show();
        $('html,body').animate({scrollTop:0},0);
      }
    }
  })
};

const isPhoneValid = function (number) {
  const pattern = /^(([1-9]{1})(\d{9}))*$/;
  if(!pattern.test(number)) {
    return false;
  }
  return true;
};

const isEmailValid = function (email) {
  const pattern = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/;
  if(!pattern.test(email)) {
    return false;
  }
  return true;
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
const getUserByEmail = function(token, email) {
  $('.find-user .message').show();
  $.ajax({
    url: basePath + 'admin/user?email=' + email,
    type: 'GET',
    headers: {
      'Authorization': 'Bearer ' + token
    },
    success: function(data) {
      console.log(data);
      fillUserData(data.userData);
      userId = data.userData.user.id;
      planId = data.userData.user.plan.id;
      user = data.userData;
      $('.find-user .message').hide();
    },
    error: function (err) {
      $('.user-info').hide();
      $('.find-user .message').addClass("error").text("Something went wrong. Please reload the page and try again.");
      alert("User not found");
    }
  });
};

const fillUserData = function (userData) {
  let createdDate = new Date(userData.user.date_created).toUTCString();
  let expireDate = new Date(new Date (userData.userSettings.activatingDate).getTime() + 30 * 24 * 60 * 60 * 1000).toUTCString();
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
  $('.update-user').show();
}
