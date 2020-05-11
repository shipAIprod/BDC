var selectedPlanId;

var $emailInput = $('input[name="email"]');
var $formGroup = $emailInput.closest('.form-group');
var env = 'web';
var reRouting = false;

function initSignUpPage(officeReady) {
  $('#valid-password').css('visibility', 'hidden');

  selectedPlanId = getQueryParam('planId');
  if(officeReady) {
    env = 'ppt';
  } else {
    perpetualLogin();
  }
  setAuthorizationParameters('self', 'signup', env);
  $('input[name="accountName"]').focus();
  $('#create-user-form').submit(function(event) {
    event.preventDefault();
    if (!checkValidity()) {
      return;
    }
    // Set identity early
    heap.identify($(event.target).find('[name=email]').val());
    grecaptcha.ready(function() {
      grecaptcha.execute(grecaptchaClientId, {
        action: 'signup'
      })
      .then(function(token) {
        requestCreateUser($(event.target), token);
      });
    });
  });

  $('#facebook-btn').on('click', function(e) {
    e.preventDefault();
    selectedPlanId = getQueryParam('planId');
    if(selectedPlanId) {
      BrowserStorage.set('planId', selectedPlanId);
    }
    if(env === 'ppt') {
      Authentication.facebookAuth(true);
    } else {
      setAuthorizationParameters('facebook', 'signup', env);
      window.location.href = socialAuthLinks.facebook;
    }
  });

  $('#google-btn').on('click', function(e) {
    e.preventDefault();
    selectedPlanId = getQueryParam('planId');
    if(selectedPlanId) {
      BrowserStorage.set('planId', selectedPlanId);
    }
    if(env === 'ppt') {
      Authentication.googleAuth(true);
    } else {
      setAuthorizationParameters('google', 'signup', env);
      window.location.href = socialAuthLinks.google;
    }
  });

  $('.login-button').on('click', function(e) {
    e.preventDefault();
    if (env === 'ppt') {
      window.location.href = basePath + 'api/v1/ppt/authorization';
    } else {
      window.location.href = '/auth/login';
    }
  });

  $('#Akqtp').on('keyup', function(e) {
    var target = e.target;
    var element = $(target).closest('.form-group');

    if (!isStrongPassword(target.value)) {
      $('#valid-password').css('visibility', 'hidden');
      $('.requirement-block').removeClass('hidden-block');
      addErrorMessage(element, 'Weak password. Please, edit to sign up.');
    } else {
      $('#valid-password').css('visibility', 'visible');
      $('.requirement-block').addClass('hidden-block');
      deleteErrorMessage(element);
    }

    validatePassword(target.value);
  });
}

function hasCapitalLetter(password) {
  return /.*[A-Z].*/.test(password);
}

function hasSmallLetter(password) {
  return /.*[a-z].*/.test(password);
}

function hasNumber(password) {
  return /.*\d.*/.test(password);
}

function hasSpecialCharacter(password) {
  return /.*[!@#$%^&*].*/.test(password);
}

function isCorrectLength(password) {
  return password.length >= 8;
}

function processPasswordValidation(selector, isValid) {
  var element = $(selector);
  var errorSymbol = '\u2718';
  var successSymbol = '\u2714';
  var text = element.text().replace(' ' + successSymbol, '').replace(' ' + errorSymbol, '');

  if (isValid) {
    element.removeClass('form__error');
    element.addClass('form__success');
    element.text(text + ' ' + successSymbol);
  } else {
    element.removeClass('form__success');
    element.addClass('form__error');
    element.text(text + ' ' + errorSymbol);
  }
}

var passwordValidator = [
  {
    selector: '#password-capital-letter-check',
    isValid: hasCapitalLetter,
  },
  {
    selector: '#password-small-letter-check',
    isValid: hasSmallLetter
  },
  {
    selector: '#password-number-check',
    isValid: hasNumber
  },
  {
    selector: '#password-specific-character-check',
    isValid: hasSpecialCharacter
  },
  {
    selector: '#password-length-check',
    isValid: isCorrectLength
  }
];

function validatePassword(password) {
  passwordValidator.forEach(function (el) {
    var isValid = el.isValid(password);
    processPasswordValidation(el.selector, isValid);
  });

  $('#submit-btn').attr('disabled', !isStrongPassword(password));
}

function isStrongPassword(password) {
  var strongRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.*[0-9])(?=.*[a-z]).{8,}$/;

  return strongRegex.test(password);
}

function requestCreateUser($form, recaptchaToken) {
  $.ajax({
    url: basePath + 'api/v1/registration/createUser',
    data: JSON.stringify({
      name: $form.find('[name=accountName]').val(),
      email: $form.find('[name=email]').val(),
      password: $form.find('[name=password]').val(),
      extra: {
        recaptchaToken: recaptchaToken
      }
    }),
    dataType: "json",
    contentType: "application/json; charset=utf-8",
    success: function(data) {
      if (data && data.token) {
        BrowserStorage.set('token', data.token);
      }
      onSignIn(data);
    },
    error: function(err) {
      console.log('some error here', err);
      if (err.status === 409) {
        addErrorMessage($formGroup, 'This email is taken');
      }

      if (err.status === 400) {
        addErrorMessage($('input[name="password"]').closest('.form-group'), err.responseText);
      }
    },
    type: 'POST'
  });
}

function onSignIn(userInfo) {
  if (reRouting) return;
  reRouting = true;

  if (env === 'ppt') {
    Authentication.emailSignIn(userInfo);
    AddIn.next(urls.mainPage);
  } else {
    window.location.href = urls.pollList;
  }
}

function checkAuthorization(cb) {
  var token = BrowserStorage.get('token');
  $.ajax({
    url: urls.authCheck,
    type: 'GET',
    contentType: 'application/json',
    headers: {
      "Authorization": 'bearer ' + token
    },
    success: function(response) {
      cb(null, response);
    },
    error: function(err) {
      cb(err);
    }
  });
}

function attemptLogin(errCb) {
  checkAuthorization(function(err, data) {
    if(err) {
      return errCb && errCb(err);
    }
    onSignIn(data);
  });
}

function perpetualLogin() {
  attemptLogin(function(err) {
    setTimeout(perpetualLogin, 2500);
  });
}

function setAuthorizationParameters(provider, type, origin) {
  BrowserStorage.set('provider', provider);
  BrowserStorage.set('type', type);
  BrowserStorage.set('origin', origin);
}

function checkValidity() {
  $('.form-group').removeClass('has-error');

  // user name validity
  if (!$('input[name="accountName"]').val()) {
    addErrorMessage($('input[name="accountName"]').closest('.form-group'), 'This field is required');
    return;
  }

  //check email validity
  if (!$emailInput.val()) {
    addErrorMessage($formGroup, 'This field is required');
    return false;
  }
  var res = $emailInput.val().match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,63}$/i);
  if (!res || !res.length) {
    addErrorMessage($formGroup, 'Invalid email address');
    return false;
  }

  //check password validity
  if (!$('input[name="password"]').val()) {
    addErrorMessage($('input[name="password"]').closest('.form-group'), 'This field is required');
    return false;
  } else if ($('input[name="password"]').val().length < 8) {
    addErrorMessage($('input[name="password"]').closest('.form-group'), 'The password length should be at least 8 characters');
    return false;
  }
  return true;
}

function addErrorMessage($formGroup, message) {
  $formGroup.addClass('has-error');
}

function deleteErrorMessage($formGroup) {
  $formGroup.removeClass('has-error');
}

// check if the input fields are prefield
(function() {
  if ($("[name=accountName]").val()) {
    $("[name=accountName]").siblings('label').addClass('active');
  }
  if ($("[name=email]").val()) {
    $("[name=email]").siblings('label').addClass('active');
  }
})();
