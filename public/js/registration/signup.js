var selectedPlanId;

var $emailInput = $('input[name="email"]');
var $formGroup = $emailInput.closest('.form-group');
var env = 'web';
var reRouting = false;


function addErrorMessage($formGroup, message) {
  $formGroup.addClass('has-error');
  $formGroup.find('.form-input-error').text(message);
}

function deleteErrorMessage($formGroup) {
  $formGroup.removeClass('has-error');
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

function validatePassword(password) {
  var isValid = isOkPassword(password) || isStrongPassword(password);
  $('#submit-btn').attr('disabled', !isValid);
  return isValid;
}

function validatePasswordField(target) {
  var element = $(target).closest('.form-group');
  var isValid = true;

  if (isStrongPassword(target.value)) {
    $('#valid-strong-password').removeClass('hidden');
    $('#valid-ok-password').addClass('hidden');
    $('#valid-weak-password').addClass('hidden');
    deleteErrorMessage(element);
  } else if (isOkPassword(target.value)) {
    $('#valid-ok-password').removeClass('hidden');
    $('#valid-strong-password').addClass('hidden');
    $('#valid-weak-password').addClass('hidden');
    deleteErrorMessage(element);
  } else {
    target.value.length
      ? $('#valid-weak-password').removeClass('hidden')
      : $('#valid-weak-password').addClass('hidden');
    $('#valid-ok-password').addClass('hidden');
    $('#valid-strong-password').addClass('hidden');
    addErrorMessage(element, 'Password needs to contain at least: one capital letter, one number, and a minimum of 8 characters.');
    isValid = false;
  }

  return validatePassword(target.value) && isValid;
}

function initSignUpPage(officeReady) {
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
    validatePasswordField(target);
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

function isStrongPassword(password) {
  var strongRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])(?=.*[0-9])(?=.*[a-z]).{12,}$/;
  return strongRegex.test(password);
}

function isOkPassword(password) {
  var okRegex = /^(?=.*[A-Z])(?=.*[0-9]).{8,}$/;
  return okRegex.test(password);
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
  var isValid = validatePasswordField($('#Akqtp')[0]);

  // user name validity
  if (!$('input[name="accountName"]').val()) {
    addErrorMessage($('input[name="accountName"]').closest('.form-group'), 'This field is required');
    isValid = false;
  }

  //check email validity
  if (!$emailInput.val()) {
    addErrorMessage($formGroup, 'This field is required');
    isValid = false;
  }
  return isValid;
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
