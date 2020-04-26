const rave = (function() {
  var fakerator = null;

  const showLoader = function() {
    $(".loader-wrapper").fadeIn(250);
  };

  const hideLoader = function() {
    $(".loader-wrapper").fadeOut(250);
  };

  const showErrorMessage = function(message) {
    if (!message.length) return;
    $('.email-auth-error-message').text(message);
    $('.email-auth-error-message').fadeIn(500);
    hideLoader();
  };

  const hideErrorMessage = function() {
    $('.email-auth-error-message').text('');
    $('.email-auth-error-message').hide();
  };

  const formatPhoneNumber = function() {
    if (typeof intlTelInputUtils !== 'undefined') {
      var currentText = $('.phoneNumber').intlTelInput("getNumber", intlTelInputUtils.numberFormat.E164);
      if (typeof currentText === 'string') {
        $('.phoneNumber').intlTelInput('setNumber', currentText);
      }
    }
  }

  const validateFormFields = function(data) {
    var errorMessage = '';
    if (!data.email) {
      errorMessage = 'Please provide an email';
    } else if (!Array.isArray(data.email.match(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i))) {
      errorMessage = 'The entered email is invalid';
    } else if (!data.phoneNumber) {
      errorMessage = 'Please provide a phone number';
    } else if(!$('.phoneNumber').intlTelInput('isValidNumber')) {
      errorMessage = 'The entered phone number is invalid';
    } else {
      hideErrorMessage();
    }

    showErrorMessage(errorMessage);
    return errorMessage.length === 0;
  };

  const setupListeners = function() {
    $('body').on('initAuth', function() {
      showLoader();
    });

    $('.phoneNumber').on("keyup change", formatPhoneNumber);

    $('body').on('authFailed', function() {
      $('.auth').addClass('visible');
      hideLoader();
    });

    $('body').on('authComplete', function(e, verified) {
      hideLoader();
    });

    $('.btn-enter').on('click', function(e) {
      e.preventDefault();
      if (!fakerator) {
        fakerator = new Fakerator();
      }
      var params = {
        email: $('.form-group .email').val(),
        password: $('.phoneNumber').intlTelInput('getNumber'),
        birthday: fakerator.date.between(new Date('Jan 1 1940'), new Date('Jan 1 1980')),
        phoneNumber: +$('.phoneNumber').intlTelInput('getNumber'),
        name: fakerator.names.name()
      };

      if(!validateFormFields(params)) {
        return;
      }
      showLoader();
      gamification.signUp(params, function(err, data) {
        if (err) {
          showErrorMessage('We were unable to enter you at this time, please try again.');
        } else if (data && data.errorMessage) {
          if(data.errorMessage === 'User already exists') {
            gamification.signIn(params, function(err, data) {
              if(err) {
                showErrorMessage('We were unable to retrieve your information, please try again.');
              } else if(data && data.errorMessage) {
                if(data.errorMessage.indexOf('Incorrect') !== -1) {
                  showErrorMessage('Your email or phone number does not match our records, please try again');
                } else {
                  showErrorMessage(data.errorMessage);
                }
              } else {
                gamification.saveUserInfo(data, 'email', function() {});
              }
            });
          } else {
            showErrorMessage(data.errorMessage);
          }
        } else {
          gamification.saveUserInfo(data, 'email', function() {});
        }
      });
    });
  };

  const init = function() {
    setupListeners();
    $('.phoneNumber').intlTelInput({
      preferredCountries: ['us', 'ca'],
      nationalMode: true,
      initialCountry: 'us',
      utilsScript: 'https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/12.1.0/js/utils.js'
    });
  };

  init();})();
