var fakerator = null;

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
}

function hideErrorMessage() {
  $('.email-auth-error-message').text('');
  $('.email-auth-error-message').hide();
}

function validateSignUpFields(data, clb) {
  var errorMessage = '';
  if (!data.email) {
    errorMessage = 'Please provide an email';
  } else if (!Array.isArray(data.email.match(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i))) {
    errorMessage = 'The entered email is invalid';
  } else {
    hideErrorMessage();
  }

  showErrorMessage(errorMessage);
  clb(errorMessage.length > 0);
}

$('body').on('initAuth', function() {
  showLoader();
});

$('body').on('authFailed', function() {
  $('.auth').addClass('visible');
  hideLoader();
});

$('body').on('authComplete', function() {
  hideLoader();
});

$('.btn-enter').on('click', function(e) {
  e.preventDefault();
  if(!fakerator) {
    fakerator = new Fakerator();
  }
  var data = {
    email: $('.form-group .email').val(),
    password: fakerator.misc.uuid(),
    birthday: fakerator.date.between(new Date('Jan 1 1940'), new Date('Jan 1 1980')),
    name: fakerator.names.name()
  };

  validateSignUpFields(data, function(err) {
    !err && gamification.signUp(data, function(err, data) {
      if (err) {
        return showErrorMessage('We were unable to process your entry, please try again.');
      } else if (data && data.errorMessage) {
        return showErrorMessage(data.errorMessage);
      }
      gamification.saveUserInfo(data, 'email', function() {});
    });
  });

});