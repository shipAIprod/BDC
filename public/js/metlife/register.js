$(document).ready(function($) {
  FastClick.attach(document.body);
  $('body').addClass('start');

  $('.form-group .birthday').datepicker({
    autoclose: true,
    title: 'Date of Birth',
    format: 'yyyy-mm-dd',
    language: $('body').hasClass('lang-es') ? 'es' : 'en',
  });
  $('.form-group .birthday').datepicker('setDate', new Date());
});

function showLoader() {
  $(".loader-wrapper").fadeIn(250);
}

function hideLoader() {
  $(".loader-wrapper").fadeOut(250);
}

function showErrorMessage(message) {
  if (!message.length) return;
  $('.email-auth-error-message').text(message);
  $('.email-auth-error-message').fadeIn(500);
  hideLoader();
  $('.content-clip').scrollTop(0);
}

function hideErrorMessage() {
  $('.email-auth-error-message').text('');
  $('.email-auth-error-message').hide();
}

function validateSignUpFields(data, clb) {
  var errorMessage = '';
  if (!$('.optIn.terms input').is(':checked')) {
    errorMessage = 'Please accept the terms & conditions to proceed';
  } else if (!data.name) {
    errorMessage = 'Please provide your full name';
  } else if (!data.birthday) {
    errorMessage = 'Please provide a date of birth';
  } else if (!data.phoneNumber) {
    errorMessage = 'Please provide a phone number';
  } else if (!data.email) {
    errorMessage = 'Please provide an email';
  } else if (!Array.isArray(data.email.match(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i))) {
    errorMessage = 'The entered email is invalid';
  } else if (!data.password) {
    errorMessage = 'Please provide a password';
  } else if (data.password !== $('.confirm-password').val()) {
    errorMessage = 'Please enter the same password';
  } else if (!data.zipCode) {
    errorMessage = 'Please provide a zip code';
  } else {
    hideErrorMessage();
  }

  showErrorMessage(errorMessage);
  clb(errorMessage.length > 0);
}

function toPlay(err) {
  if (err) {
    return hideLoader();
  }
  window.location.href = gamification.getLink('play');
}

function getBirthday() {
  return $('.form-group .birthday').val();
}

function getName() {
  var fName = $('.form-group .fName').val();
  var lName = $('.form-group .lName').val();
  if (!fName && !lName) return null;
  return fName + ' ' + lName;
}

function getOptIns() {
  var optIns = [];
  $('.optIn').each(function() {
    if (!$(this).find('input').is(':checked')) return;
    optIns.push($(this).find('span').text());
  });
  return optIns;
}

$('.btn-prize').on('click', function(e) {
  e.preventDefault();
  $('body').addClass('show-prize');
});

$('.btn-rules').on('click', function(e) {
  e.preventDefault();
  $('body').addClass('show-rules');
});

$('.btn-closeoverlay').on('click', function(e) {
  e.preventDefault();
  $('body').removeClass('show-prize show-rules');
});

$('#signup').on('click', function(e) {
  e.preventDefault();
  var data = {
    email: $('.form-group .email').val(),
    password: $('.form-group .password').val(),
    birthday: getBirthday(),
    name: getName(),
    zipCode: $('.form-group .zipCode').val(),
    phoneNumber: $('.form-group .phoneNumber').val(),
    optIns: JSON.stringify(getOptIns()),
  };

  validateSignUpFields(data, function(err) {
    !err && gamification.signUp(data, function(err, data) {
      if (err) {
        return showErrorMessage('There was an error when trying to sign you up, please try again.');
      } else if (data && data.errorMessage) {
        return showErrorMessage(data.errorMessage);
      }
      gamification.saveUserInfo(data, 'email', toPlay);
    });
  });

});