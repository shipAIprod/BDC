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
    $('.email-auth-error-message')
    .text(message)
    .fadeIn(500);
    hideLoader();
    $('.form-group .email').show();
    $('.auth-content .btn-enter').show();
  };

  const hideErrorMessage = function() {
    $('.email-auth-error-message')
    .text('')
    .hide();
  };

  const validateFormFields = function(data) {
    var errorMessage = '';
    if (!data.email) {
      errorMessage = 'Please provide an email';
    } else if (!Array.isArray(data.email.match(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i))) {
      errorMessage = 'The entered email is invalid';
    } else {
      hideErrorMessage();
    }

    showErrorMessage(errorMessage);
    return errorMessage.length === 0;
  };

  const onAuthStateChange = function() {
    $('body').on('initAuth', function() {
      showLoader();
    });

    $('body').on('authFailed', function() {
      $('.auth').addClass('visible');
      hideLoader();
    });

    $('body').on('authAborted', function() {
      $('.auth').addClass('visible');
      hideLoader();
    });

    $('body').on('authComplete', function() {
      $('.auth').removeClass('visible');
      hideLoader();
    });
  };

  const getLoginParams = function(email) {
    email = email || $('.form-group .email').val();
    return {
      email: email,
      password: $('.password').val(),
      birthday: fakerator.date.between(new Date('Jan 1 1940'), new Date('Jan 1 1980')),
      name: fakerator.names.name()
    };
  };

  const login = function(params) {
    showLoader();
    gamification.signUp(params, function(err, data) {
      if (err) {
        showErrorMessage('We were unable to enter you at this time, please try again.');
      } else if (data && data.errorMessage) {
        if(data.errorMessage === '[500] User already exists') {
          gamification.signIn(params, function(err, data) {
            if(err) {
              showErrorMessage('We were unable to retrieve your information, please try again.');
            } else if(data && data.errorMessage) {
              if(data.errorMessage.indexOf('Incorrect') !== -1) {
                showErrorMessage('Your email does not match our records, please try again');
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
  };

  const setupListeners = function() {
    onAuthStateChange();

    /*if(!gamification) {
      return new Noty({
        type: 'error',
        theme: 'metroui',
        text: 'Gamification must be enabled to use this template'
      }).show();
    }*/
    const authState = gamification.getAuthState();
    if(authState === 'success') {
      hideLoader();
    } else if(['failed', 'aborted'].indexOf(authState) !== -1) {
      $('.auth').addClass('visible');
      hideLoader();
    }

    $('.auth-content .btn-enter').on('click', function(e) {
      e.preventDefault();
      const params = getLoginParams();

      if(!validateFormFields(params)) {
        return;
      }
      login(params);
    });
  };

  const autoLogin = function() {
    const emailQs = getParameterByName('email');
    if(gamification && emailQs) {
      login(getLoginParams(emailQs));
    } else {
      $('.form-group .email').show();
      $('.auth-content .btn-enter').show();
      gamification.getPollSettings(function() {});
    }
  };

  const init = function() {
    if (!fakerator) {
      fakerator = new Fakerator();
    }
    setupListeners();
    autoLogin();
  };

  init();
})();
